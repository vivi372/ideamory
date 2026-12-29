import type { MemoAiStatus } from "@ideamory/api-spec";

/**
 * 메모 카드에 렌더링되는 링크 미리보기(OGP) 뷰 모델입니다.
 */
export interface MemoLinkPreview {
  title: string;
  description: string;
  domain: string;
  url: string;
}

/**
 * 프론트엔드 타임라인·지식망·검색에서 공용으로 사용하는 메모 뷰 모델입니다.
 * `@ideamory/api-spec`의 `MemoAiStatus`를 수용합니다.
 */
export interface MemoItem {
  id: string;
  content: string;
  category: string | null;
  status: MemoAiStatus;
  createdAt: string;
  deletedAt: string | null;
  linkPreview?: MemoLinkPreview;
  isNew?: boolean;
  justCategorized?: boolean;
}

/**
 * 두 메모 간의 의미적 유사도 간선 모델입니다.
 */
export interface RelationEdge {
  source: string;
  target: string;
  similarity: number;
}
