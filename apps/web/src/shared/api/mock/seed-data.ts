import type { MemoAiStatus } from "@ideamory/api-spec";

/**
 * Mock 단독 실행 환경에서 사용하는 OGP 링크 미리보기 데이터 구조입니다.
 */
export interface MockLinkPreview {
  title: string;
  description: string;
  domain: string;
  url: string;
}

/**
 * Mock 단독 실행 환경에서 사용하는 메모 엔티티 모델입니다.
 */
export interface MockMemoRecord {
  id: string;
  content: string;
  category: string | null;
  status: MemoAiStatus;
  createdAt: string;
  deletedAt: string | null;
  linkPreview?: MockLinkPreview;
  isNew?: boolean;
  justCategorized?: boolean;
}

/**
 * Mock 지식망 유사도 간선 모델입니다.
 */
export interface MockRelationEdge {
  source: string;
  target: string;
  similarity: number;
}

/**
 * 최초 진입 시 타임라인 최상단에 노출되는 온보딩 시드 메모(`/guide` OGP 포함) 및
 * 프로토타입의 리얼리스틱 메모 시드 데이터입니다.
 */
export const INITIAL_MOCK_MEMOS: MockMemoRecord[] = [
  {
    id: "m_guide_seed",
    content:
      "Ideamory에 오신 것을 환영해요! 아래 사용 가이드를 눌러 0.1초 캡처와 지식망 활용법을 살펴보세요. https://ideamory.app/guide",
    category: "사용 가이드",
    status: "COMPLETED",
    createdAt: "2026-12-28 19:00",
    deletedAt: null,
    linkPreview: {
      title: "Ideamory 사용 가이드 — 0.1초 만에 생각 캡처하기",
      description:
        "뇌의 캐시 메모리, 아이디모리를 200% 활용하는 방법을 확인해 보세요.",
      domain: "ideamory.app",
      url: "/guide",
    },
  },
  {
    id: "m1",
    content:
      "Ideamory 디자인 원칙: 종이 미색 바닥과 딥 에스프레소 잉크를 기본으로 두고, 유채색은 AI와 수정 상태에만 최소한으로 켠다.",
    category: "디자인",
    status: "COMPLETED",
    createdAt: "2026-12-28 18:10",
    deletedAt: null,
  },
  {
    id: "m2",
    content:
      "메모를 두 번 탭하면 하단 입력창에서 바로 수정할 수 있어요. 길게 누르면 카테고리 변경과 삭제 시트가 열립니다.",
    category: "사용 가이드",
    status: "COMPLETED",
    createdAt: "2026-12-28 17:42",
    deletedAt: null,
  },
  {
    id: "m3",
    content:
      "피드 어디서든 오른쪽으로 스와이프하면 풀스크린 카테고리 드로어가 손가락을 따라 열리고, 왼쪽으로 밀면 부드럽게 닫힌다.",
    category: "개발",
    status: "COMPLETED",
    createdAt: "2026-12-28 16:05",
    deletedAt: null,
  },
  {
    id: "m4",
    content:
      "비슷한 카테고리 정리 테스트용 메모: 코딩 관련 짧은 스니펫과 브라우저 이벤트 처리는 개발 카테고리로 합쳐두면 찾기 편하다.",
    category: "코딩",
    status: "COMPLETED",
    createdAt: "2026-12-28 14:30",
    deletedAt: null,
  },
  {
    id: "m5",
    content:
      "React에서 멀티라인 입력창을 1줄과 2단으로 전환할 때는 CSS Grid 위치만 바꿔야 한글 조합 포커스가 끊기지 않는다.",
    category: "코딩",
    status: "COMPLETED",
    createdAt: "2026-12-28 13:15",
    deletedAt: null,
  },
  {
    id: "m6",
    content:
      "AI 답변은 채팅처럼 길게 쌓지 않고, 핵심 결론 1줄과 근거 메모 몇 건으로 깔끔하게 교체해서 보여주는 편이 메모 앱에 맞다.",
    category: "AI",
    status: "COMPLETED",
    createdAt: "2026-12-27 21:30",
    deletedAt: null,
  },
  {
    id: "m7",
    content:
      "웹 타이포그래피와 종이 질감 UI 참고 아티클 https://editorial-notes.example/warm-paper",
    category: "디자인",
    status: "COMPLETED",
    createdAt: "2026-12-27 11:20",
    deletedAt: null,
    linkPreview: {
      title: "종이 질감과 단색 그림자로 만드는 조용한 인터페이스",
      description:
        "테두리를 덜어내고 면의 밝기 차이와 솔리드 오프셋 그림자만으로 촉각적인 깊이를 만드는 방법.",
      domain: "editorial-notes.example",
      url: "https://editorial-notes.example/warm-paper",
    },
  },
  {
    id: "m9",
    content:
      "잠깐 떠올랐던 단상 — 네트워크 연결이 불안정할 때 저장되어 분류되지 않은 메모입니다.",
    category: null,
    status: "FAILED",
    createdAt: "2026-12-27 09:05",
    deletedAt: null,
  },
  {
    id: "m8",
    content:
      "초안 단계에서 썼던 오래된 메모 — 휴지통에서 복구하거나 영구 삭제할 수 있습니다.",
    category: "기획",
    status: "COMPLETED",
    createdAt: "2026-12-26 22:15",
    deletedAt: "2026-12-28 11:00",
  },
];

/**
 * Mock 지식망 유사도 간선 시드 데이터입니다.
 */
export const INITIAL_MOCK_EDGES: MockRelationEdge[] = [
  { source: "m_guide_seed", target: "m2", similarity: 0.84 },
  { source: "m1", target: "m7", similarity: 0.86 },
  { source: "m1", target: "m6", similarity: 0.78 },
  { source: "m3", target: "m4", similarity: 0.82 },
  { source: "m3", target: "m5", similarity: 0.79 },
  { source: "m4", target: "m5", similarity: 0.88 },
  { source: "m2", target: "m3", similarity: 0.75 },
  { source: "m2", target: "m6", similarity: 0.68 },
];

export const INITIAL_CLIPBOARD_URL =
  "https://editorial-notes.example/tactile-ui";
