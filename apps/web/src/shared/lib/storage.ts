/**
 * SSR Hydration 불일치를 방지하기 위해 클라이언트 마운트 이후에만
 * `localStorage`에서 값을 안전하게 조회합니다.
 *
 * @param key 스토리지 키
 * @param fallback 조회 실패 또는 미존재 시 반환할 기본값
 * @returns 파싱된 저장 값 또는 기본값
 */
export function readClientStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * 클라이언트 `localStorage`에 JSON 직렬화된 값을 안전하게 저장합니다.
 *
 * @param key 스토리지 키
 * @param value 저장할 값
 */
export function writeClientStorage(key: string, value: unknown): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 스토리지 쿼터 초과 또는 프라이빗 모드 무시
  }
}
