/**
 * 문두 `@카테고리명` 지시어 파싱 결과 모델
 */
export interface ParsedDirectiveResult {
  /** 추출된 카테고리 표시 이름 (없으면 null) */
  categoryName: string | null;
  /** DB 정규화 비교용 키 (없으면 null) */
  normalizedName: string | null;
  /** 지시어 제거 후 정돈된 메모 본문 */
  cleanedContent: string;
}

/**
 * 요청 헤더(`X-Gemini-Api-Key`, `X-Gemini-Model`)에서 추출한 BYOK 설정 컨텍스트입니다.
 */
export interface ByokContext {
  /** 사용자 개인 Google Gemini API Key (미전달 시 서버 기본 키 Fallback) */
  apiKey?: string;
  /** 사용자가 선택한 Gemini 생성 모델 ID (미전달 시 서버 기본 모델 Fallback) */
  model?: string;
}
