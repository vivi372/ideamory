import { Controller, Post, Body, HttpCode, HttpStatus } from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiSecurity,
  ApiBody,
} from "@nestjs/swagger";
import {
  VerifyGeminiKeySchema,
  type VerifyGeminiKeyDto,
  type VerifyGeminiKeyResponseDto,
} from "@ideamory/api-spec";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { AiService } from "./ai.service";

/**
 * AI 엔진 설정(BYOK Google Gemini API 키 검증 및 가용 모델 목록 조회) REST API 컨트롤러입니다.
 */
@ApiTags("ai")
@ApiBearerAuth("Authorization")
@ApiSecurity("X-Guest-Token")
@ApiSecurity("X-Trace-Id")
@Controller("api/v1/ai")
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * 사용자가 입력한 Google Gemini API 키의 유효성을 검증하고,
   * 해당 키에서 `generateContent`로 사용 가능한 텍스트 생성 모델 목록을 필터링해 반환합니다.
   *
   * @param dto 검증할 Gemini API Key DTO
   * @returns 검증 결과 및 정규화된 모델 옵션 목록
   */
  @Post("verify-key")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Google Gemini API 키 검증 및 가용 모델 목록 조회",
    description:
      "Google Gemini models 엔드포인트를 검증하고 generateContent 지원 및 제외 키워드 필터링이 완료된 모델 목록을 반환합니다.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["apiKey"],
      properties: {
        apiKey: { type: "string", example: "AIzaSy..." },
      },
    },
  })
  @ApiResponse({ status: 200, description: "API 키 검증 및 모델 목록 조회 성공" })
  @ApiResponse({ status: 400, description: "유효하지 않거나 만료된 API 키" })
  @ApiResponse({ status: 429, description: "Gemini API 할당량 초과" })
  @ApiResponse({ status: 502, description: "Google Gemini API 서버 연결 실패" })
  async verifyKey(
    @Body(new ZodValidationPipe(VerifyGeminiKeySchema)) dto: VerifyGeminiKeyDto
  ): Promise<VerifyGeminiKeyResponseDto> {
    return this.aiService.verifyGeminiKey(dto.apiKey);
  }
}
