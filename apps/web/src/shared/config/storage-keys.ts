/**
 * 클라이언트 `localStorage`에 영속화하는 애플리케이션 전역 스토리지 키 상수입니다.
 */
export const STORAGE_KEYS = {
  /** 듀얼 뷰 모드 상태 (`'CACHE' | 'GRAPH'`) */
  VIEW_MODE: "ideamory_view_mode",
  /** 지식망 모드 연결도 코사인 유사도 임계치 (`0.70 ~ 0.85`, 기본 `0.80`) */
  GRAPH_THRESHOLD: "ideamory_graph_threshold",
  /** 사용자 개인 Google Gemini BYOK API 키 (브라우저 localStorage 전용) */
  BYOK_API_KEY: "ideamory_byok_api_key",
  /** 사용자가 선택한 Gemini 생성 모델 ID (브라우저 localStorage 전용) */
  BYOK_MODEL: "ideamory_byok_model",
} as const;
