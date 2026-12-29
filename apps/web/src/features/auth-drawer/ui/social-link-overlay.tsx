"use client";

export interface SocialLinkOverlayProps {
  /** 오버레이 노출 여부 */
  open: boolean;
  /** 진행 중인 작업 제목 (예: "소셜 계정 연동 중...") */
  title?: string;
  /** 보조 설명 텍스트 */
  description?: string;
}

/**
 * 소셜 계정 연동(`POST /api/v1/auth/social/link`), 게스트 초기화, 회원탈퇴 등
 * 세션/데이터가 전면 이관·파기되는 동안 중복 클릭을 차단하는 V32 Warm Paper 오버레이입니다.
 */
export function SocialLinkOverlay({
  open,
  title = "계정 상태를 동기화하고 있습니다...",
  description = "잠시만 기다려 주세요.",
}: SocialLinkOverlayProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-busy="true"
      aria-label={title}
      className="fixed inset-0 z-[90] bg-[#F7F3EC]/85 flex items-center justify-center p-6 animate-memo-in"
    >
      <div className="tactile-card w-full max-w-[300px] rounded-[20px] px-6 py-5 flex flex-col items-center text-center gap-2.5">
        <div className="flex items-center gap-1.5 h-4 mb-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-1" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#437273] ink-dot-2" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-3" />
        </div>
        <h2 className="font-editorial text-[15px] font-semibold text-[#2E2620] m-0">
          {title}
        </h2>
        <p className="text-[12px] leading-[18px] text-[#2E2620]/60 whitespace-pre-line m-0">
          {description}
        </p>
      </div>
    </div>
  );
}
