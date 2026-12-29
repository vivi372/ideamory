"use client";

/**
 * 1-Depth 인앱 서비스 이용약관 및 개인정보 처리방침 오버레이 뷰입니다.
 */
export function LegalOverlayView({ type }: { type: "terms" | "privacy" }) {
  return (
    <main className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full space-y-4">
      <div className="bg-[#EDE7DC]/70 rounded-2xl p-5 space-y-3 text-[13px] leading-[21px] text-[#2E2620]/80">
        <h3 className="font-editorial text-[15px] font-semibold text-[#2E2620]">
          {type === "terms"
            ? "Ideamory 서비스 이용약관"
            : "Ideamory 개인정보 처리방침"}
        </h3>
        <p>
          {type === "terms"
            ? "Ideamory는 사용자가 작성한 메모의 소유권을 전적으로 사용자에게 귀속시키며, 게스트 모드에서도 별도 가입 없이 모든 핵심 기능을 제공합니다."
            : "Ideamory는 프로필 사진이나 이메일 주소를 화면에 수집·노출하지 않으며, 백업 연동 시 최소한의 식별자만 암호화하여 기록 동기화에 사용합니다."}
        </p>
        <p className="text-[12px] text-[#2E2620]/55">
          시행일: 2026년 12월 28일
        </p>
      </div>
    </main>
  );
}
