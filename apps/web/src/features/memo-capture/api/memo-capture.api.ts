import type { MemoItem } from "@/entities/memo";
import { useMockDbStore } from "@/shared/api/mock";
import {
  extractUrl,
  getCurrentTimestamp,
  inferMockCategory,
  normalizeCategoryName,
} from "@/shared/lib/text-utils";

/**
 * 1단계 Mock 환경에서 0.1초 퀵 캡처를 수행합니다.
 * 문두 `@카테고리` 지시어를 즉시 파싱하며, 미지정 시 `PENDING` 상태로 선반영 후
 * 1.25초 뒤 AI 자동 분류 완료(`COMPLETED`) 상태로 전이합니다.
 *
 * @param rawContent 입력된 메모 본문
 * @param fallbackCategory 현재 선택된 카테고리 필터 (없으면 `null`)
 */
export function createMockMemo(
  rawContent: string,
  fallbackCategory: string | null,
): void {
  const trimmed = rawContent.trim();
  if (!trimmed) return;

  const tagMatch = trimmed.match(/^@([^\s]+)\s+(.+)$/s);
  const explicitCategory = tagMatch
    ? normalizeCategoryName(tagMatch[1])
    : fallbackCategory;
  const bodyText = tagMatch ? tagMatch[2].trim() : trimmed;
  const foundUrl = extractUrl(bodyText);

  const newId = `m_${Date.now()}`;
  const newMemo: MemoItem = {
    id: newId,
    content: bodyText,
    category: explicitCategory,
    status: explicitCategory ? "COMPLETED" : "PENDING",
    createdAt: getCurrentTimestamp(),
    deletedAt: null,
    isNew: true,
    linkPreview: foundUrl
      ? {
          title: "링크 미리보기",
          description: "저장한 주소의 요약 정보를 자동으로 정리했습니다.",
          domain: foundUrl.replace(/^https?:\/\//, "").split("/")[0],
          url: foundUrl,
        }
      : undefined,
  };

  const db = useMockDbStore.getState();
  const activeMemos = db.memos.filter((m) => m.deletedAt === null);

  db.setMemos((prev) => [newMemo, ...prev]);

  if (activeMemos.length > 0) {
    db.setEdges((prev) => [
      ...prev,
      { source: newId, target: activeMemos[0].id, similarity: 0.78 },
    ]);
  }

  if (!explicitCategory) {
    window.setTimeout(() => {
      const inferred = inferMockCategory(bodyText);
      useMockDbStore.getState().setMemos((prev) =>
        prev.map((m) =>
          m.id === newId
            ? {
                ...m,
                category: inferred,
                status: "COMPLETED",
                justCategorized: true,
              }
            : m,
        ),
      );
      window.setTimeout(() => {
        useMockDbStore.getState().setMemos((prev) =>
          prev.map((m) =>
            m.id === newId
              ? { ...m, isNew: false, justCategorized: false }
              : m,
          ),
        );
      }, 750);
    }, 1250);
  } else {
    window.setTimeout(() => {
      useMockDbStore
        .getState()
        .setMemos((prev) =>
          prev.map((m) => (m.id === newId ? { ...m, isNew: false } : m)),
        );
    }, 550);
  }
}

/**
 * Mock 환경에서 메모 본문을 수정합니다.
 *
 * @param memoId 수정 대상 메모 ID
 * @param content 새 본문 내용
 */
export function updateMockMemoContent(memoId: string, content: string): void {
  const trimmed = content.trim();
  if (!trimmed) return;
  useMockDbStore
    .getState()
    .setMemos((prev) =>
      prev.map((m) => (m.id === memoId ? { ...m, content: trimmed } : m)),
    );
}

/**
 * Mock 환경에서 메모 카테고리를 수동으로 지정합니다.
 *
 * @param memoId 대상 메모 ID
 * @param category 지정할 카테고리명
 */
export function assignMockMemoCategory(memoId: string, category: string): void {
  const normalized = normalizeCategoryName(category);
  if (!normalized) return;
  useMockDbStore.getState().setMemos((prev) =>
    prev.map((m) =>
      m.id === memoId
        ? { ...m, category: normalized, status: "COMPLETED" }
        : m,
    ),
  );
}

/**
 * Mock 환경에서 메모를 휴지통으로 소프트 삭제합니다.
 *
 * @param memoId 삭제할 메모 ID
 */
export function softDeleteMockMemo(memoId: string): void {
  const timestamp = getCurrentTimestamp();
  useMockDbStore
    .getState()
    .setMemos((prev) =>
      prev.map((m) =>
        m.id === memoId ? { ...m, deletedAt: timestamp } : m,
      ),
    );
}

/**
 * Mock 환경에서 휴지통의 메모를 원래 카테고리로 즉시 복구합니다.
 *
 * @param memoId 복구할 메모 ID
 */
export function restoreMockMemo(memoId: string): void {
  useMockDbStore
    .getState()
    .setMemos((prev) =>
      prev.map((m) => (m.id === memoId ? { ...m, deletedAt: null } : m)),
    );
}

/**
 * Mock 환경에서 휴지통의 메모를 영구 삭제합니다.
 *
 * @param memoId 영구 삭제할 메모 ID
 */
export function permanentDeleteMockMemo(memoId: string): void {
  const db = useMockDbStore.getState();
  db.setMemos((prev) => prev.filter((m) => m.id !== memoId));
  db.setEdges((prev) =>
    prev.filter((e) => e.source !== memoId && e.target !== memoId),
  );
}

/**
 * Mock 환경에서 휴지통의 모든 메모를 영구 삭제합니다.
 */
export function emptyMockTrash(): void {
  const db = useMockDbStore.getState();
  const trashedIds = new Set(
    db.memos.filter((m) => m.deletedAt !== null).map((m) => m.id),
  );
  db.setMemos((prev) => prev.filter((m) => m.deletedAt === null));
  db.setEdges((prev) =>
    prev.filter((e) => !trashedIds.has(e.source) && !trashedIds.has(e.target)),
  );
}
