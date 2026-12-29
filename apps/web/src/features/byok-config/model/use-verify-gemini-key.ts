"use client";

import { useMutation } from "@tanstack/react-query";
import type {
  VerifyGeminiKeyDto,
  VerifyGeminiKeyResponseDto,
} from "@ideamory/api-spec";
import { verifyGeminiKeyApi } from "../api/byok.api";

/**
 * Google Gemini BYOK API 키 검증 및 동적 모델 목록 조회를 수행하는 TanStack Query 뮤테이션 훅입니다.
 * UX 태그 에러(`AI_FIELD_INVALID_API_KEY`, `AI_WARN_QUOTA_EXCEEDED`, `AI_ERROR_CONNECTION_FAILED`)는
 * `apiClient` 응답 인터셉터에서 전역 `dispatchApiError`로 자동 분기 처리됩니다.
 */
export function useVerifyGeminiKey() {
  return useMutation<VerifyGeminiKeyResponseDto, unknown, VerifyGeminiKeyDto>({
    mutationFn: verifyGeminiKeyApi,
  });
}
