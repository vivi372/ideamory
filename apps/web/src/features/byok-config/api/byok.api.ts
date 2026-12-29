import type {
  VerifyGeminiKeyDto,
  VerifyGeminiKeyResponseDto,
} from "@ideamory/api-spec";
import { apiClient } from "@/shared/api";

/**
 * 사용자가 입력한 Google Gemini API 키의 유효성을 검증하고
 * 사용 가능한 생성형 모델 목록을 조회합니다. (`POST /api/v1/ai/verify-key`)
 *
 * @param dto 검증할 Gemini API Key
 * @returns 검증 여부 및 필터링된 모델 옵션 배열
 */
export async function verifyGeminiKeyApi(
  dto: VerifyGeminiKeyDto,
): Promise<VerifyGeminiKeyResponseDto> {
  const { data } = await apiClient.post<VerifyGeminiKeyResponseDto>(
    "/ai/verify-key",
    dto,
  );
  return data;
}
