/**
 * 2자리 고정 폭 건수 포맷팅 유틸리티입니다.
 *
 * @param n 표시할 건수
 * @returns 10 미만일 때 앞에 `0`을 붙인 문자열
 */
export function formatCount(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * 카테고리명을 공백 정규화합니다 (앞뒤 공백 제거 및 연속 공백 단일화).
 *
 * @param name 원본 카테고리명
 * @returns 정규화된 카테고리명
 */
export function normalizeCategoryName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

/**
 * 현재 시각을 `YYYY-MM-DD HH:mm` 형식의 로컬 타임스탬프로 반환합니다.
 *
 * @returns 포맷된 현재 시각 문자열
 */
export function getCurrentTimestamp(): string {
  const now = new Date();
  const pad = (v: number) => String(v).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}`;
}

/**
 * 본문에서 첫 번째 HTTP/HTTPS URL을 추출합니다.
 *
 * @param text 메모 본문
 * @returns 추출된 URL 또는 `null`
 */
export function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

/**
 * Mock 환경에서 메모 본문 키워드를 기반으로 카테고리를 추론합니다.
 *
 * @param text 메모 본문
 * @returns 추론된 카테고리명
 */
export function inferMockCategory(text: string): string {
  const lower = text.toLowerCase();
  if (
    lower.includes("디자인") ||
    lower.includes("폰트") ||
    lower.includes("색") ||
    lower.includes("ui")
  ) {
    return "디자인";
  }
  if (
    lower.includes("개발") ||
    lower.includes("코드") ||
    lower.includes("react") ||
    lower.includes("버그")
  ) {
    return "개발";
  }
  if (
    lower.includes("ai") ||
    lower.includes("질문") ||
    lower.includes("답변")
  ) {
    return "AI";
  }
  if (
    lower.includes("기획") ||
    lower.includes("일정") ||
    lower.includes("회의")
  ) {
    return "기획";
  }
  return "아이디어";
}

/**
 * 검색어 하이라이트를 위해 본문을 일치 구간과 일반 구간으로 분리합니다.
 *
 * @param text 원본 텍스트
 * @param query 강조할 검색어
 * @returns `{ text: string; matched: boolean }[]` 세그먼트 배열
 */
export function splitHighlightSegments(
  text: string,
  query?: string,
): Array<{ text: string; matched: boolean }> {
  const q = query?.trim();
  if (!q) {
    return [{ text, matched: false }];
  }
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      matched: part.toLowerCase() === q.toLowerCase(),
    }));
}
