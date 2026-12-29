import { Injectable, Logger, HttpStatus, Optional } from "@nestjs/common";
import { v7 as uuidv7 } from "uuid";
import {
  ERROR_CODES,
  type AiSearchRequestDto,
  type AiSearchResponseDto,
  type CreateMemoDto,
  type UpdateMemoDto,
  type GetMemosQueryDto,
  type MemoResponseDto,
  type SearchMemoQueryDto,
  type SearchResultResponseDto,
  type RelatedMemoQueryDto,
  type RelatedMemoResponseDto,
} from "@ideamory/api-spec";
import type { DbExecutor } from "@ideamory/db";
import { BusinessException } from "../../common/exceptions/business.exception";
import { LogTrace } from "../../common/decorators/log-trace.decorator";
import {
  assertOwnerIdentity,
  type OwnerIdentity,
} from "../../common/types/owner.type";
import { AiService } from "../ai/ai.service";
import type { ByokContext } from "../ai/ai.type";
import { CategoryService } from "../category/category.service";
import { OgpService } from "../ogp/ogp.service";
import {
  sanitizeSearchQuery,
  toMemoResponseDto,
  toMemoResponseList,
  toRelatedMemoResponseList,
  toSearchResultResponseList,
} from "./memo.helper";
import { MemoRepository } from "./memo.repository";
import { RagService } from "./services/rag.service";

/** 휴지통 영구 보관 기한 (30일, 밀리초 단위) */
const TRASH_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * 메모 코어 비즈니스 서비스
 *
 * [2단계 비동기 퀵 캡처 파이프라인 (Two-Phase Pipeline)]
 * 1. 동기 1단계: 문두 `@카테고리` 지시어만 즉시 파싱하고 미지정 시 `'미분류'`(`ai_status = 'PENDING'`)로 DB에 선저장하여 0.1초 내 `201 Created`를 반환합니다.
 * 2. 비동기 2단계: 응답 반환 후 백그라운드에서 Gemini 가변 카테고리 분류, 768차원 임베딩 생성, 대표 URL 1개 OGP 크롤링을 비차단(Non-blocking) 실행합니다.
 */
@Injectable()
export class MemoService {
  private readonly logger = new Logger(MemoService.name);

  constructor(
    private readonly memoRepository: MemoRepository,
    private readonly aiService: AiService,
    private readonly ogpService: OgpService,
    @Optional() private readonly categoryService?: CategoryService,
    @Optional() private readonly ragService?: RagService
  ) {}

  /**
   * 정규화 카테고리명으로 기존 카테고리를 조회하고, 미존재 시 UUID v7을 선발급해 동시성 안전하게 생성합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param name 표시용 카테고리 이름 (1~10자)
   * @param normalizedName 공백 제거·소문자 정규화 키
   * @param tx 선택적 트랜잭션 실행기
   * @returns 확정된 카테고리(id, name)
   */
  private async resolveOrCreateCategory(
    owner: OwnerIdentity,
    name: string,
    normalizedName: string,
    tx?: DbExecutor
  ): Promise<{ id: string; name: string }> {
    const existing = await this.memoRepository.findCategoryByNormalizedName(
      owner,
      normalizedName,
      tx
    );
    if (existing) {
      return existing;
    }

    const newId = uuidv7();
    await this.memoRepository.insertCategoryIgnoreConflict(
      { id: newId, owner, name, normalizedName },
      tx
    );

    const resolved = await this.memoRepository.findCategoryByNormalizedName(
      owner,
      normalizedName,
      tx
    );
    return resolved ?? { id: newId, name };
  }

  /**
   * 0.1초 퀵 캡처 요청을 처리합니다.
   * 1단계 동기 선저장 후 즉시 201 응답을 반환하고, 2단계 AI 분류·임베딩·OGP 크롤링을 백그라운드에서 실행합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param dto 클라이언트 선발급 UUID v7 및 본문(1~5000자)
   * @returns 즉시 생성된 메모 응답 DTO
   */
  @LogTrace()
  async createMemo(
    owner: OwnerIdentity,
    dto: CreateMemoDto,
    options?: { fixedCategoryName?: string | null; byok?: ByokContext }
  ): Promise<MemoResponseDto> {
    assertOwnerIdentity(owner);

    const fixedName = options?.fixedCategoryName?.trim();
    const hasFixedCategory = Boolean(fixedName && fixedName.length > 0);

    // 1. 고정 카테고리 지정 시 AI 분류를 바이패스하고, 미지정 시 문두 @카테고리 지시어 파싱
    const directive = hasFixedCategory
      ? {
          categoryName: fixedName!,
          normalizedName: fixedName!.replace(/\s+/g, "").toLowerCase(),
          cleanedContent: dto.content,
        }
      : this.aiService.parseLeadingCategoryDirective(dto.content);
    const hasExplicitDirective =
      hasFixedCategory ||
      (directive.categoryName !== null && directive.normalizedName !== null);

    const initialCategoryName = hasExplicitDirective
      ? directive.categoryName!
      : "미분류";
    const initialNormalizedName = hasExplicitDirective
      ? directive.normalizedName!
      : "미분류";
    const initialAiStatus = hasExplicitDirective ? "COMPLETED" : "PENDING";

    // 2. 단일 트랜잭션 내에서 초기 카테고리 확정 및 메모 즉시 INSERT
    const created = await this.memoRepository.withTransaction(async (tx) => {
      const category = await this.resolveOrCreateCategory(
        owner,
        initialCategoryName,
        initialNormalizedName,
        tx
      );

      const timestamps = await this.memoRepository.insertMemo(
        {
          id: dto.id,
          owner,
          categoryId: category.id,
          content: directive.cleanedContent,
          aiStatus: initialAiStatus,
        },
        tx
      );

      return { category, timestamps };
    });

    // 3. 비동기 2단계 파이프라인 트리거 (요청 컨텍스트 종료 후에도 BYOK 헤더 값이 유실되지 않도록 인자 전달)
    void this.runBackgroundEnrichment(
      dto.id,
      owner,
      directive.cleanedContent,
      hasExplicitDirective,
      created.category,
      options?.byok
    );

    return {
      id: dto.id,
      content: directive.cleanedContent,
      categoryId: created.category.id,
      categoryName: created.category.name,
      aiStatus: initialAiStatus,
      ogpId: null,
      ogp: null,
      deletedAt: null,
      createdAt: created.timestamps.createdAt.toISOString(),
      updatedAt: created.timestamps.updatedAt.toISOString(),
    };
  }

  /**
   * 백그라운드에서 문두 지시어가 없었던 메모의 AI 카테고리를 추론하고 카테고리를 확정합니다.
   */
  private async classifyCategoryInBackground(
    owner: OwnerIdentity,
    content: string,
    hasExplicitDirective: boolean,
    byok?: ByokContext
  ): Promise<{ id: string; name: string } | undefined> {
    if (hasExplicitDirective) {
      return undefined;
    }

    const existingCategories =
      await this.memoRepository.findCategoriesByOwner(owner);
    const candidateNames = existingCategories
      .filter(
        (cat) =>
          cat.normalizedName !== "미분류" &&
          cat.normalizedName !== "사용가이드"
      )
      .map((cat) => cat.name);

    const suggested = await this.aiService.classifyMemoCategory(
      content,
      candidateNames,
      byok
    );
    if (
      !suggested ||
      suggested.normalizedName === "미분류" ||
      suggested.normalizedName === "사용가이드"
    ) {
      return undefined;
    }

    return this.resolveOrCreateCategory(
      owner,
      suggested.name,
      suggested.normalizedName
    );
  }

  /**
   * 백그라운드에서 메모 본문 내 첫 번째 대표 URL 1개를 추출해 OGP 크롤링 및 캐싱을 수행합니다.
   */
  private async resolveOgpIdInBackground(
    memoId: string,
    content: string
  ): Promise<string | undefined> {
    const firstUrl = this.ogpService.extractFirstUrl(content);
    if (!firstUrl) {
      return undefined;
    }

    try {
      const ogp = this.ogpService.parseAndCacheOgpWithFallback
        ? await this.ogpService.parseAndCacheOgpWithFallback(firstUrl)
        : await this.ogpService.parseAndCacheOgp(firstUrl);
      return ogp.id;
    } catch (ogpError: any) {
      this.logger.warn(
        `백그라운드 OGP 파싱 스킵 (memoId: ${memoId}, url: ${firstUrl}): ${ogpError?.message || ogpError}`
      );
      return undefined;
    }
  }

  /**
   * 백그라운드에서 메모 768차원 임베딩을 생성하고, 신규 카테고리의 경우 배치 임베딩 및 유사 카테고리 탐지를 트리거합니다.
   */
  private async generateEmbeddingsInBackground(
    content: string,
    targetCategory?: { id: string; name: string },
    byok?: ByokContext
  ): Promise<number[] | null> {
    const shouldEmbedCategory =
      !!this.categoryService &&
      !!targetCategory &&
      targetCategory.name !== "미분류" &&
      !(await this.categoryService.hasCategoryEmbedding(targetCategory.id));

    if (shouldEmbedCategory && targetCategory) {
      const [memoVec, categoryVec] = await this.aiService.batchEmbedContents(
        [content, targetCategory.name],
        byok
      );
      if (categoryVec) {
        void this.categoryService!.syncCategoryEmbeddingAndDetectSimilar(
          targetCategory.id,
          targetCategory.name,
          categoryVec
        );
      }
      return memoVec ?? null;
    }

    return this.aiService.generateEmbedding(content, byok);
  }

  /**
   * 2단계 비동기 백그라운드 파이프라인:
   * LLM 가변 카테고리 분류(지시어 미존재 시), Gemini 768차원 임베딩 생성, 대표 URL 1개 OGP 크롤링을 병렬 수행합니다.
   * 백그라운드 작업 중 오류가 발생해도 UnhandledRejection 없이 안전하게 로깅만 남깁니다.
   */
  @LogTrace()
  protected async runBackgroundEnrichment(
    memoId: string,
    owner: OwnerIdentity,
    content: string,
    hasExplicitDirective: boolean,
    initialCategory?: { id: string; name: string },
    byok?: ByokContext
  ): Promise<void> {
    try {
      const [classifyResult, ogpResult] = await Promise.allSettled([
        this.classifyCategoryInBackground(
          owner,
          content,
          hasExplicitDirective,
          byok
        ),
        this.resolveOgpIdInBackground(memoId, content),
      ]);

      if (classifyResult.status === "rejected") {
        this.logger.warn(
          `AI 카테고리 분류 실패 — '미분류' 유지 후 임베딩 계속 진행 (memoId: ${memoId}): ${classifyResult.reason?.message || classifyResult.reason}`
        );
      }

      const classifiedCategory =
        classifyResult.status === "fulfilled" ? classifyResult.value : undefined;
      const ogpId = ogpResult.status === "fulfilled" ? ogpResult.value : undefined;

      const resolvedCategoryId = classifiedCategory?.id;
      const targetCategory = classifiedCategory ?? initialCategory;
      const nextAiStatus = hasExplicitDirective
        ? "COMPLETED"
        : resolvedCategoryId
          ? "COMPLETED"
          : "FAILED";

      const embedding = await this.generateEmbeddingsInBackground(
        content,
        targetCategory,
        byok
      ).catch((embedError: any) => {
        this.logger.warn(
          `백그라운드 임베딩 생성 실패 (memoId: ${memoId}): ${embedError?.message || embedError}`
        );
        return null;
      });

      await this.memoRepository.updateMemoBackgroundEnrichment(memoId, {
        ...(resolvedCategoryId ? { categoryId: resolvedCategoryId } : {}),
        aiStatus: nextAiStatus,
        ...(embedding ? { embedding } : {}),
        ...(ogpId ? { ogpId } : {}),
      });

      // 임시 '미분류' 플레이스홀더 카테고리가 새 카테고리로 대체되어 참조가 0건이 되었으면 즉시 정리
      if (
        !hasExplicitDirective &&
        resolvedCategoryId &&
        initialCategory?.name === "미분류"
      ) {
        await this.memoRepository
          .deleteOrphanCategories()
          .catch(() => undefined);
      }
    } catch (error: any) {
      this.logger.error(
        `비동기 메모 백그라운드 파이프라인 실패 (memoId: ${memoId}): ${error?.message || error}`
      );
      await this.memoRepository
        .updateMemoBackgroundEnrichment(memoId, {
          aiStatus: hasExplicitDirective ? "COMPLETED" : "FAILED",
        })
        .catch(() => undefined);
    }
  }

  /**
   * 소유자의 메인 타임라인 또는 30일 휴지통 메모 목록을 최신순으로 조회합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param query 카테고리 필터 및 휴지통 조회 플래그
   * @returns OGP 메타데이터가 조인된 메모 목록
   */
  @LogTrace()
  async getMemos(
    owner: OwnerIdentity,
    query: GetMemosQueryDto
  ): Promise<MemoResponseDto[]> {
    assertOwnerIdentity(owner);

    const rows = await this.memoRepository.findMemosWithOgp(owner, {
      categoryId: query.categoryId,
      deleted: query.deleted ?? false,
    });

    return toMemoResponseList(rows);
  }

  /**
   * 메모 본문 인라인 수정 또는 카테고리 수동 변경을 처리합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param memoId 수정할 메모 UUID
   * @param dto 수정할 content 및/또는 categoryId
   * @returns 수정 완료된 최신 메모 DTO
   * @throws BusinessException 대상 메모 또는 카테고리가 없으면 404 Not Found, AI 분류 진행 중(PENDING)이면 400 발생
   */
  @LogTrace()
  async updateMemo(
    owner: OwnerIdentity,
    memoId: string,
    dto: UpdateMemoDto
  ): Promise<MemoResponseDto> {
    assertOwnerIdentity(owner);

    const existing = await this.memoRepository.findMemoByIdAndOwner(
      memoId,
      owner
    );
    if (!existing) {
      throw new BusinessException(
        "수정할 메모를 찾을 수 없습니다.",
        ERROR_CODES.MEMO_WARN_NOT_FOUND,
        HttpStatus.NOT_FOUND
      );
    }

    if (dto.categoryId) {
      if (existing.aiStatus === "PENDING") {
        throw new BusinessException(
          "AI 분류가 진행 중인 메모는 카테고리를 변경할 수 없습니다.",
          ERROR_CODES.COMMON_FIELD_FORMAT,
          HttpStatus.BAD_REQUEST
        );
      }
      const targetCategory = await this.memoRepository.findCategoryByIdAndOwner(
        dto.categoryId,
        owner
      );
      if (!targetCategory) {
        throw new BusinessException(
          "선택한 카테고리를 찾을 수 없습니다.",
          ERROR_CODES.CATEGORY_WARN_NOT_FOUND,
          HttpStatus.NOT_FOUND
        );
      }
    }

    await this.memoRepository.updateMemoById(memoId, owner, {
      content: dto.content,
      categoryId: dto.categoryId,
      ...(dto.categoryId ? { aiStatus: "COMPLETED" } : {}),
    });

    const updated = await this.memoRepository.findMemoByIdAndOwner(
      memoId,
      owner
    );
    return toMemoResponseDto(updated!);
  }

  /**
   * 실수 방지를 위해 메모를 즉시 영구 삭제하지 않고 30일 휴지통으로 이동(Soft Delete)합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param memoId 삭제할 메모 UUID
   * @throws BusinessException 대상 메모가 존재하지 않으면 404 Not Found 발생
   */
  @LogTrace()
  async softDeleteMemo(
    owner: OwnerIdentity,
    memoId: string
  ): Promise<void> {
    assertOwnerIdentity(owner);

    const updated = await this.memoRepository.updateMemoDeletedAt(
      memoId,
      owner,
      new Date()
    );
    if (updated.length === 0) {
      throw new BusinessException(
        "삭제할 메모를 찾을 수 없습니다.",
        ERROR_CODES.MEMO_WARN_NOT_FOUND,
        HttpStatus.NOT_FOUND
      );
    }
  }

  /**
   * 휴지통에 보관된 메모를 활성 타임라인으로 원클릭 복구(deleted_at = NULL)합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param memoId 복구할 메모 UUID
   * @returns 복구된 메모 응답 DTO
   * @throws BusinessException 대상 메모가 존재하지 않으면 404 Not Found 발생
   */
  @LogTrace()
  async restoreMemo(
    owner: OwnerIdentity,
    memoId: string
  ): Promise<MemoResponseDto> {
    assertOwnerIdentity(owner);

    const restored = await this.memoRepository.updateMemoDeletedAt(
      memoId,
      owner,
      null
    );
    if (restored.length === 0) {
      throw new BusinessException(
        "복구할 메모를 찾을 수 없습니다.",
        ERROR_CODES.MEMO_WARN_NOT_FOUND,
        HttpStatus.NOT_FOUND
      );
    }

    const record = await this.memoRepository.findMemoByIdAndOwner(
      memoId,
      owner
    );
    return toMemoResponseDto(record!);
  }

  /**
   * Gemini 하이브리드 검색 엔진(FTS 0.4 + Vector 코사인 유사도 0.6)을 실행합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param query 검색어(`q`), 최소 벡터 임계값(`threshold`), 반환 상한(`limit`)
   * @returns 가중치 합산 점수(`finalScore`) 내림차순 검색 결과 목록
   */
  @LogTrace()
  async searchMemos(
    owner: OwnerIdentity,
    query: SearchMemoQueryDto,
    byok?: ByokContext
  ): Promise<SearchResultResponseDto[]> {
    assertOwnerIdentity(owner);

    const sanitizedQuery = sanitizeSearchQuery(query.q);
    if (!sanitizedQuery) {
      throw new BusinessException(
        "검색어를 입력해 주세요.",
        ERROR_CODES.COMMON_FIELD_REQUIRED,
        HttpStatus.BAD_REQUEST
      );
    }

    const queryVector = await this.aiService.generateEmbedding(
      sanitizedQuery,
      byok
    );
    if (!queryVector) {
      this.logger.warn(
        `검색어 임베딩 생성 실패로 FTS 단독 폴백 검색을 수행합니다 (q length: ${sanitizedQuery.length})`
      );
    }

    const rows = await this.memoRepository.searchMemosHybrid({
      owner,
      queryText: sanitizedQuery,
      queryVector,
      threshold: query.threshold ?? 0.65,
      limit: query.limit ?? 30,
    });

    return toSearchResultResponseList(rows);
  }

  /**
   * 특정 기준 메모의 768차원 임베딩 벡터를 바탕으로 1-Depth 의미론적 연관 메모를 추천합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param memoId 기준 메모 UUID v7
   * @param query 최소 코사인 유사도(`threshold`) 및 반환 상한(`limit`)
   * @returns 유사도 내림차순 연관 메모 목록 (임베딩 미생성 상태인 경우 빈 배열)
   */
  @LogTrace()
  async getRelatedMemos(
    owner: OwnerIdentity,
    memoId: string,
    query: RelatedMemoQueryDto
  ): Promise<RelatedMemoResponseDto[]> {
    assertOwnerIdentity(owner);

    const sourceMemo = await this.memoRepository.findMemoEmbeddingByIdAndOwner(
      memoId,
      owner
    );
    if (!sourceMemo || sourceMemo.deletedAt !== null) {
      throw new BusinessException(
        "기준 메모를 찾을 수 없습니다.",
        ERROR_CODES.MEMO_WARN_NOT_FOUND,
        HttpStatus.NOT_FOUND
      );
    }

    if (!sourceMemo.embedding) {
      return [];
    }

    const rows = await this.memoRepository.findRelatedMemos({
      owner,
      sourceMemoId: sourceMemo.id,
      sourceVector: sourceMemo.embedding,
      threshold: query.threshold ?? 0.75,
      limit: query.limit ?? 10,
    });

    return toRelatedMemoResponseList(rows);
  }

  /**
   * 6-1. 내 메모 기반 AI 브레인 RAG 자연어 검색을 실행해 구조화 마크다운 브리핑과 근거 메모를 반환합니다.
   *
   * @param owner 요청 주체(userId 또는 guestToken)
   * @param dto 자연어 검색 질문 DTO
   * @returns 마크다운 브리핑(`answer`) 및 상위 3~5건 근거 메모(`sources`)
   */
  @LogTrace()
  async aiSearchMemos(
    owner: OwnerIdentity,
    dto: AiSearchRequestDto,
    byok?: ByokContext
  ): Promise<AiSearchResponseDto> {
    assertOwnerIdentity(owner);
    if (!this.ragService) {
      throw new BusinessException(
        "AI 검색 서비스가 초기화되지 않았습니다.",
        ERROR_CODES.SYSTEM_FATAL_INTERNAL,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    return this.ragService.searchAndBrief(owner, dto, byok);
  }

  /**
   * 매일 자정 크론에서 호출되어 30일 경과 휴지통 메모를 영구 삭제하고,
   * 참조 카운트가 0건이 된 고아 카테고리를 일괄 정리(Garbage Collection)합니다.
   */
  @LogTrace()
  async cleanupExpiredTrashAndOrphans(): Promise<{
    deletedMemoCount: number;
    deletedCategoryCount: number;
  }> {
    const cutoffDate = new Date(Date.now() - TRASH_RETENTION_MS);

    return this.memoRepository.withTransaction(async (tx) => {
      const deletedMemos = await this.memoRepository.deleteExpiredTrashMemos(
        cutoffDate,
        tx
      );
      const deletedCategories =
        await this.memoRepository.deleteOrphanCategories(tx);

      return {
        deletedMemoCount: deletedMemos.length,
        deletedCategoryCount: deletedCategories.length,
      };
    });
  }
}
