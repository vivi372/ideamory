"use client";

import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { CornerDownRight, RefreshCw, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type {
  AiSearchResponseDto,
  MemoResponseDto,
  RelatedMemoResponseDto,
  SearchResultResponseDto,
} from "@ideamory/api-spec";
import { MemoRow } from "@/entities/memo";
import { fetchRelatedMemosApi } from "@/features/related-memos";
import { queryKeys } from "@/shared/api";
import { formatCount } from "@/shared/lib/text-utils";
import { usePullToRefresh } from "../model/use-pull-to-refresh";

const ICON_STROKE = 1.25;

interface RelatedFootnoteInlineProps {
  memoId: string;
  isExpanded: boolean;
  onSelectRelated: (memoId: string) => void;
}

/**
 * `[연결 N]` 펼침 시 `GET /api/v1/memos/:id/related`를 조회하여
 * 해당 메모 아래에 인라인 각주 형태로 연관 메모를 렌더링하는 내부 컴포넌트입니다.
 */
function RelatedFootnoteInline({
  memoId,
  isExpanded,
  onSelectRelated,
}: RelatedFootnoteInlineProps) {
  const { data: relatedList = [], isLoading } = useQuery<
    RelatedMemoResponseDto[]
  >({
    queryKey: queryKeys.memos.related(memoId),
    queryFn: () =>
      fetchRelatedMemosApi(memoId, {
        threshold: 0.75,
        limit: 3,
      }),
    enabled: isExpanded,
    staleTime: 60_000,
  });

  if (!isExpanded) return null;

  return (
    <div className="pl-3 border-l border-[#2E2620]/15 space-y-1.5">
      {isLoading ? (
        <div className="bg-[#EDE7DC]/50 rounded-lg px-2.5 py-2 text-[12px] text-[#2E2620]/50">
          연결된 메모 불러오는 중...
        </div>
      ) : relatedList.length === 0 ? (
        <div className="bg-[#EDE7DC]/50 rounded-lg px-2.5 py-2 text-[12px] text-[#2E2620]/50">
          연결된 메모가 없습니다.
        </div>
      ) : (
        relatedList.slice(0, 3).map((rel) => (
          <div
            key={rel.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRelated(rel.id);
            }}
            className="bg-[#EDE7DC]/80 hover:bg-[#EDE7DC] rounded-lg px-2.5 py-2 cursor-pointer transition-colors"
          >
            <div className="flex items-start gap-1.5">
              <CornerDownRight
                className="w-3.5 h-3.5 text-[#2E2620]/45 shrink-0 mt-0.5"
                strokeWidth={ICON_STROKE}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] leading-[18px] text-[#2E2620]/80 line-clamp-2">
                  {rel.content}
                </p>
                <span className="mt-0.5 inline-block text-[10.5px] text-[#2E2620]/45">
                  {rel.categoryName || "미분류"}
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export interface FeedWorkspaceViewProps {
  isMobileView: boolean;
  subScreen: null | "search" | "ai";
  isSkeletonLoading: boolean;
  isSearchLoading: boolean;
  aiLoading: boolean;
  aiQuery: string;
  aiBriefing: AiSearchResponseDto | null;
  executedSearchQuery: string;
  searchResults: SearchResultResponseDto[];
  displayedMemos: MemoResponseDto[];
  expandedRelatedIds: Record<string, boolean>;
  editingMemoId: string | null;
  focusedFeedMemoId: string | null;
  memoRowRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  onToggleRelated: (memoId: string) => void;
  onDoubleTapEdit: (memo: MemoResponseDto) => void;
  onLongPress: (memoId: string) => void;
  onJumpToMemo: (memoId: string) => void;
  onOpenLink: (url: string) => void;
  onRefresh?: () => Promise<void> | void;
}

/**
 * 실제 REST API(`GET /memos`, `GET /memos/search`, `POST /memos/ai-search`)와 연동되는
 * 메인 피드 타임라인, Tier 1 비차단 스켈레톤 로딩, 2계층 검색 결과 및 AI 단일 브리핑 뷰입니다.
 */
export function FeedWorkspaceView({
  isMobileView,
  subScreen,
  isSkeletonLoading,
  isSearchLoading,
  aiLoading,
  aiQuery,
  aiBriefing,
  executedSearchQuery,
  searchResults,
  displayedMemos,
  expandedRelatedIds,
  editingMemoId,
  focusedFeedMemoId,
  memoRowRefs,
  onToggleRelated,
  onDoubleTapEdit,
  onLongPress,
  onJumpToMemo,
  onOpenLink,
  onRefresh,
}: FeedWorkspaceViewProps) {
  const scrollContainerRef = useRef<HTMLElement | null>(null);
  const {
    pullDistance,
    isRefreshing,
    isReadyToRefresh,
    handlePointerDown,
  } = usePullToRefresh({
    enabled: subScreen === null && Boolean(onRefresh),
    scrollContainerRef,
    onRefresh,
  });

  const exactResults = searchResults.filter((r) => r.ftsScore > 0);
  const relatedResults = searchResults.filter(
    (r) => r.ftsScore === 0 && r.vectorScore >= 0.65,
  );

  return (
    <main
      ref={scrollContainerRef}
      onPointerDown={handlePointerDown}
      className="flex-1 overflow-y-auto touch-pan-y overscroll-y-contain w-full"
    >
      {(pullDistance > 0 || isRefreshing) && (
        <div
          style={{ height: `${Math.round(pullDistance)}px` }}
          className="w-full flex items-center justify-center overflow-hidden transition-[height] duration-150 ease-out"
        >
          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#437273]">
            <RefreshCw
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                isRefreshing
                  ? "animate-spin"
                  : isReadyToRefresh
                    ? "rotate-180"
                    : "rotate-0"
              }`}
              strokeWidth={1.6}
            />
            <span>
              {isRefreshing
                ? "새로고침 중..."
                : isReadyToRefresh
                  ? "놓으면 새로고침"
                  : "당겨서 새로고침"}
            </span>
          </div>
        </div>
      )}
      <div className="w-full max-w-2xl mx-auto px-4 pb-36">
        {/* TIER 1: Non-Blocking Tonal Skeleton Loading */}
        {isSkeletonLoading && subScreen === null ? (
          <div className="pt-2 divide-y divide-[#2E2620]/[0.06]">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="py-4 space-y-2.5 animate-pulse">
                <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[88%]" />
                <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[64%]" />
                <div className="flex items-center gap-2 pt-1">
                  <div className="h-4 w-12 bg-[#EDE7DC] rounded" />
                  <div className="h-3 w-10 bg-[#EDE7DC]/70 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : subScreen === "ai" ? (
          /* AI ANSWER VIEW (Single-Briefing Replace) */
          <div className="pt-4 space-y-5">
            {aiLoading ? (
              <section className="bg-[#E6EFEF]/65 rounded-2xl p-4 overflow-hidden relative">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#96BCBC]/30 overflow-hidden">
                  <div className="w-1/3 h-full bg-[#437273] animate-ai-hairline" />
                </div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#437273] mb-3">
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                  <span>관련 메모 살피는 중...</span>
                </div>
                <div className="space-y-2.5 animate-pulse">
                  <div className="h-4 bg-[#96BCBC]/25 rounded w-4/5" />
                  <div className="h-3 bg-[#96BCBC]/20 rounded w-full" />
                  <div className="h-3 bg-[#96BCBC]/20 rounded w-3/4" />
                </div>
              </section>
            ) : aiBriefing ? (
              <>
                <section className="bg-[#E6EFEF]/65 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11.5px] font-semibold text-[#437273] flex items-center gap-1.5">
                      <Sparkles
                        className="w-3.5 h-3.5"
                        strokeWidth={ICON_STROKE}
                      />
                      AI 요약
                    </span>
                    <span className="text-[11px] text-[#2E2620]/50 truncate max-w-[60%]">
                      {aiQuery}
                    </span>
                  </div>
                  <div className="text-[13.5px] leading-[22px] text-[#2E2620]/85 space-y-2 [&_strong]:font-semibold [&_strong]:text-[#2E2620] [&_ul]:space-y-2 [&_ul]:pl-3 [&_li]:relative [&_li]:pl-2.5">
                    <ReactMarkdown>{aiBriefing.answer}</ReactMarkdown>
                  </div>
                </section>

                {aiBriefing.sources.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                      <span className="text-[11.5px] font-medium text-[#2E2620]/60">
                        참고한 메모
                      </span>
                      <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                        {formatCount(aiBriefing.sources.length)}
                      </span>
                    </div>
                    {aiBriefing.sources.map((src) => {
                      const matched =
                        displayedMemos.find((m) => m.id === src.id) ??
                        ({
                          id: src.id,
                          content: src.content,
                          categoryId: src.categoryId ?? "",
                          categoryName: src.categoryName,
                          aiStatus: "COMPLETED",
                          deletedAt: null,
                          createdAt: src.createdAt,
                        } satisfies MemoResponseDto);
                      const isExp = Boolean(expandedRelatedIds[matched.id]);
                      return (
                        <MemoRow
                          key={matched.id}
                          isMobileView={isMobileView}
                          memo={matched}
                          isExpanded={isExp}
                          onToggleRelated={() => onToggleRelated(matched.id)}
                          relatedFootnoteSlot={
                            <RelatedFootnoteInline
                              memoId={matched.id}
                              isExpanded={isExp}
                              onSelectRelated={onJumpToMemo}
                            />
                          }
                          isEditingTarget={editingMemoId === matched.id}
                          onDoubleTapEdit={() => onDoubleTapEdit(matched)}
                          onLongPress={() => onLongPress(matched.id)}
                          onOpenLink={onOpenLink}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="py-16 text-center text-[13.5px] text-[#2E2620]/55">
                하단 입력창에 질문을 입력해 보세요.
              </div>
            )}
          </div>
        ) : subScreen === "search" ? (
          /* SEARCH RESULTS VIEW (Tier 1 Keyword + Tier 2 Related >= 0.65) */
          <div className="pt-3 space-y-6">
            {isSearchLoading ? (
              <div className="divide-y divide-[#2E2620]/[0.06]">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="py-4 space-y-2.5 animate-pulse">
                    <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[80%]" />
                    <div className="h-3 bg-[#EDE7DC]/70 rounded-md w-[50%]" />
                  </div>
                ))}
              </div>
            ) : exactResults.length === 0 && relatedResults.length === 0 ? (
              <div className="py-16 text-center text-[13.5px] text-[#2E2620]/55">
                “{executedSearchQuery}”와 일치하는 메모가 없습니다.
              </div>
            ) : (
              <>
                {exactResults.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                      <span className="text-[11.5px] font-medium text-[#2E2620]/60">
                        키워드 일치
                      </span>
                      <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                        {formatCount(exactResults.length)}
                      </span>
                    </div>
                    {exactResults.map((res) => {
                      const memo: MemoResponseDto = {
                        id: res.id,
                        content: res.content,
                        categoryId: res.categoryId,
                        categoryName: res.categoryName,
                        aiStatus: "COMPLETED",
                        ogp: res.ogp,
                        deletedAt: null,
                        createdAt: res.createdAt,
                      };
                      const isExp = Boolean(expandedRelatedIds[memo.id]);
                      return (
                        <MemoRow
                          key={memo.id}
                          isMobileView={isMobileView}
                          memo={memo}
                          highlightQuery={executedSearchQuery}
                          isExpanded={isExp}
                          onToggleRelated={() => onToggleRelated(memo.id)}
                          relatedFootnoteSlot={
                            <RelatedFootnoteInline
                              memoId={memo.id}
                              isExpanded={isExp}
                              onSelectRelated={onJumpToMemo}
                            />
                          }
                          isEditingTarget={editingMemoId === memo.id}
                          onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                          onLongPress={() => onLongPress(memo.id)}
                          onOpenLink={onOpenLink}
                        />
                      );
                    })}
                  </section>
                )}

                {relatedResults.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                      <span className="text-[11.5px] font-medium text-[#437273]">
                        관련된 메모
                      </span>
                      <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                        {formatCount(relatedResults.length)}
                      </span>
                    </div>
                    {relatedResults.map((res) => {
                      const memo: MemoResponseDto = {
                        id: res.id,
                        content: res.content,
                        categoryId: res.categoryId,
                        categoryName: res.categoryName,
                        aiStatus: "COMPLETED",
                        ogp: res.ogp,
                        deletedAt: null,
                        createdAt: res.createdAt,
                      };
                      const isExp = Boolean(expandedRelatedIds[memo.id]);
                      return (
                        <MemoRow
                          key={memo.id}
                          isMobileView={isMobileView}
                          memo={memo}
                          similarityBadge={res.vectorScore}
                          isExpanded={isExp}
                          onToggleRelated={() => onToggleRelated(memo.id)}
                          relatedFootnoteSlot={
                            <RelatedFootnoteInline
                              memoId={memo.id}
                              isExpanded={isExp}
                              onSelectRelated={onJumpToMemo}
                            />
                          }
                          isEditingTarget={editingMemoId === memo.id}
                          onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                          onLongPress={() => onLongPress(memo.id)}
                          onOpenLink={onOpenLink}
                        />
                      );
                    })}
                  </section>
                )}
              </>
            )}
          </div>
        ) : (
          /* MAIN FEED STREAM */
          <div>
            {displayedMemos.length === 0 ? (
              <div className="py-16 text-center text-[13.5px] text-[#2E2620]/45">
                표시할 메모가 없습니다. 하단 입력창에 생각을 적어보세요.
              </div>
            ) : (
              displayedMemos.map((memo) => {
                const isExp = Boolean(expandedRelatedIds[memo.id]);
                return (
                  <MemoRow
                    key={memo.id}
                    rowRef={(el) => {
                      memoRowRefs.current[memo.id] = el;
                    }}
                    isMobileView={isMobileView}
                    memo={memo}
                    isExpanded={isExp}
                    onToggleRelated={() => onToggleRelated(memo.id)}
                    relatedFootnoteSlot={
                      <RelatedFootnoteInline
                        memoId={memo.id}
                        isExpanded={isExp}
                        onSelectRelated={onJumpToMemo}
                      />
                    }
                    isEditingTarget={editingMemoId === memo.id}
                    isFocusedJumpTarget={focusedFeedMemoId === memo.id}
                    onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                    onLongPress={() => onLongPress(memo.id)}
                    onOpenLink={onOpenLink}
                  />
                );
              })
            )}
          </div>
        )}
      </div>
    </main>
  );
}
