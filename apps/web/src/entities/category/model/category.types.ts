import type { MemoItem } from "@/entities/memo";

/**
 * 카테고리 칩 클라우드에서 사용하는 요약 모델입니다.
 */
export interface CategorySummary {
  name: string;
  count: number;
}

/**
 * 활성 메모 목록에서 1건 이상 존재하는 카테고리만 추출·정렬합니다.
 * 활성 메모가 0건이 된 카테고리는 즉시 목록에서 제외(0ms 자동 숨김)되며,
 * 병합 제안이 활성화된 경우 `코딩` 칩을 `개발` 바로 옆에 배치합니다.
 *
 * @param activeMemos 삭제되지 않은 활성 메모 목록
 * @param mergeDismissed 병합 제안 거절 여부
 * @returns 정렬된 카테고리 요약 배열
 */
export function buildActiveCategories(
  activeMemos: MemoItem[],
  mergeDismissed: boolean,
): CategorySummary[] {
  const counts = new Map<string, number>();
  for (const m of activeMemos) {
    if (m.category && m.status === "COMPLETED") {
      counts.set(m.category, (counts.get(m.category) || 0) + 1);
    }
  }

  const sorted = Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  if (!mergeDismissed) {
    const devIdx = sorted.findIndex((c) => c.name === "개발");
    const codingIdx = sorted.findIndex((c) => c.name === "코딩");
    if (devIdx !== -1 && codingIdx !== -1) {
      const [codingItem] = sorted.splice(codingIdx, 1);
      const nextDevIdx = sorted.findIndex((c) => c.name === "개발");
      sorted.splice(nextDevIdx + 1, 0, codingItem);
    }
  }

  return sorted;
}
