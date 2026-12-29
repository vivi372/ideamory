import { useMockDbStore, type MockAuthProvider } from "@/shared/api/mock";

/**
 * 1단계 Mock 환경에서 소셜 계정 연동 상태를 전환합니다.
 *
 * @param provider 전환할 인증 공급자 (`guest` | `kakao` | `google` | `github`)
 */
export function setMockAuthProvider(provider: MockAuthProvider): void {
  useMockDbStore.getState().setAuthProvider(provider);
}

/**
 * 1단계 Mock 환경에서 게스트 데이터를 초기 시드 상태로 리셋합니다.
 */
export function resetMockGuestData(): void {
  useMockDbStore.getState().resetAll();
}
