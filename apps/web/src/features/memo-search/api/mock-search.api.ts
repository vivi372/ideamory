import type { MemoItem, RelationEdge } from "@/entities/memo";

/**
 * AI 브레인 단일 브리핑 카드 데이터 모델입니다.
 */
export interface MockAiBriefing {
  query: string;
  lead: string;
  bullets: { title: string; body: string }[];
  followUp?: string;
  sourceMemoIds: string[];
}

/**
 * 2계층 하이브리드 검색 결과 데이터 모델입니다.
 */
export interface MockSearchResult {
  exact: MemoItem[];
  related: { memo: MemoItem; score: number }[];
}

/**
 * 1단계 Mock 환경에서 명시적 2계층 하이브리드 검색(Tier 1 키워드 일치 + Tier 2 유사도 0.65 이상)을 수행합니다.
 *
 * @param query 검색어
 * @param activeMemos 활성 메모 목록
 * @param edges 유사도 간선 목록
 * @returns Tier 1 / Tier 2 분리 결과 또는 `null`
 */
export function runMockHybridSearch(
  query: string,
  activeMemos: MemoItem[],
  edges: RelationEdge[],
): MockSearchResult | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const exact = activeMemos.filter(
    (m) =>
      m.content.toLowerCase().includes(q) ||
      (m.category && m.category.toLowerCase().includes(q)),
  );
  const exactIds = new Set(exact.map((m) => m.id));

  const relatedMap = new Map<string, number>();
  for (const e of edges) {
    if (e.similarity < 0.65) continue;
    if (exactIds.has(e.source) && !exactIds.has(e.target)) {
      relatedMap.set(
        e.target,
        Math.max(relatedMap.get(e.target) || 0, e.similarity),
      );
    } else if (exactIds.has(e.target) && !exactIds.has(e.source)) {
      relatedMap.set(
        e.source,
        Math.max(relatedMap.get(e.source) || 0, e.similarity),
      );
    }
  }

  const related = Array.from(relatedMap.entries())
    .map(([id, score]) => {
      const memo = activeMemos.find((m) => m.id === id);
      return memo ? { memo, score } : null;
    })
    .filter((x): x is { memo: MemoItem; score: number } => Boolean(x))
    .sort((a, b) => b.score - a.score);

  return { exact, related };
}

/**
 * 1단계 Mock 환경에서 AI 단일 브리핑 응답을 생성합니다.
 *
 * @param query 사용자 질문
 * @param activeMemos 활성 메모 목록
 * @returns AI 브리핑 응답 객체
 */
export function buildMockAiBriefing(
  query: string,
  activeMemos: MemoItem[],
): MockAiBriefing {
  const keywords = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 1);
  const scored = activeMemos
    .map((m) => {
      const hay = `${m.content} ${m.category || ""}`.toLowerCase();
      const hits = keywords.reduce(
        (acc, kw) => acc + (hay.includes(kw) ? 1 : 0),
        0,
      );
      return { memo: m, hits };
    })
    .sort((a, b) => b.hits - a.hits);

  const matched = scored.filter((s) => s.hits > 0);
  const topSources = (matched.length > 0 ? matched : scored)
    .slice(0, 3)
    .map((s) => s.memo);

  return {
    query,
    lead: `“${query}”과 관련해 저장된 핵심 메모 ${topSources.length}건을 정리했습니다.`,
    bullets: topSources.map((m) => ({
      title: m.category || "미분류",
      body: m.content,
    })),
    followUp:
      "참고: 드로어에서 비슷한 카테고리를 하나로 합쳐두면 다음 답변이 더 간결해집니다.",
    sourceMemoIds: topSources.map((m) => m.id),
  };
}
