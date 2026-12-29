import { STORAGE_KEYS } from "../config/storage-keys";

export interface StoredByokConfig {
  apiKey: string;
  model: string;
}

/**
 * 브라우저 `localStorage`에서 저장된 BYOK Gemini API 키를 조회합니다.
 */
export function getByokApiKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.BYOK_API_KEY)?.trim();
    return val || null;
  } catch {
    return null;
  }
}

/**
 * 브라우저 `localStorage`에서 저장된 BYOK Gemini 모델 ID를 조회합니다.
 */
export function getByokModel(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.BYOK_MODEL)?.trim();
    return val || null;
  } catch {
    return null;
  }
}

/**
 * 브라우저 `localStorage`에 사용자 BYOK Gemini API 키와 선택 모델을 저장합니다.
 * 서버 DB에는 절대 저장하지 않습니다.
 */
export function saveByokConfig(config: StoredByokConfig): void {
  if (typeof window === "undefined") return;
  try {
    const trimmedKey = config.apiKey.trim();
    const trimmedModel = config.model.trim();
    if (trimmedKey) {
      window.localStorage.setItem(STORAGE_KEYS.BYOK_API_KEY, trimmedKey);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.BYOK_API_KEY);
    }
    if (trimmedModel) {
      window.localStorage.setItem(STORAGE_KEYS.BYOK_MODEL, trimmedModel);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.BYOK_MODEL);
    }
  } catch {
    // 스토리지 접근 불가 환경 무시
  }
}

/**
 * 브라우저 `localStorage`에 저장된 BYOK 키·모델을 초기화하여 서버 기본 설정으로 복원합니다.
 */
export function clearByokConfig(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.BYOK_API_KEY);
    window.localStorage.removeItem(STORAGE_KEYS.BYOK_MODEL);
  } catch {
    // 무시
  }
}
