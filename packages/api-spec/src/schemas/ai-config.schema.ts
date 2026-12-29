import { z } from "zod";

/**
 * POST /api/v1/ai/verify-key (사용자 Gemini API 키 연결 테스트 요청 DTO)
 */
export const VerifyGeminiKeySchema = z.object({
  apiKey: z
    .string()
    .trim()
    .min(1, "Google Gemini API 키를 입력해 주세요."),
});

export type VerifyGeminiKeyDto = z.infer<typeof VerifyGeminiKeySchema>;

/**
 * 동적 모델 필터링을 통과한 Gemini 생성 모델 옵션 DTO
 */
export const ModelOptionSchema = z.object({
  id: z.string(),
  displayName: z.string(),
});

export type ModelOptionDto = z.infer<typeof ModelOptionSchema>;

/**
 * POST /api/v1/ai/verify-key 응답 DTO
 */
export const VerifyGeminiKeyResponseSchema = z.object({
  valid: z.boolean(),
  models: z.array(ModelOptionSchema),
});

export type VerifyGeminiKeyResponseDto = z.infer<
  typeof VerifyGeminiKeyResponseSchema
>;
