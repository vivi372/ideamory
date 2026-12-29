import { useMockDbStore } from "@/shared/api/mock";

/**
 * 1단계 Mock 환경에서 원본 카테고리를 대상 카테고리로 즉시 통합합니다.
 * 병합 되돌리기 히스토리는 유지하지 않습니다.
 *
 * @param sourceName 통합될 원본 카테고리명
 * @param targetName 유지될 대상 카테고리명
 */
export function mergeMockCategory(
  sourceName: string,
  targetName: string,
): void {
  if (!sourceName || !targetName || sourceName === targetName) return;
  useMockDbStore
    .getState()
    .setMemos((prev) =>
      prev.map((m) =>
        m.category === sourceName ? { ...m, category: targetName } : m,
      ),
    );
}

/**
 * 1단계 Mock 환경에서 유사 카테고리 병합 제안을 영구 거절합니다.
 */
export function dismissMockMergeSuggestion(): void {
  useMockDbStore.getState().setMergeDismissed(true);
}
