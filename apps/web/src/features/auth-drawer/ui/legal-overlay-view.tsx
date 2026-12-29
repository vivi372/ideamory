"use client";

const LEGAL_DOCUMENTS: Record<
  "terms" | "privacy",
  {
    kicker: string;
    title: string;
    sections: readonly { heading: string; body: string }[];
  }
> = {
  terms: {
    kicker: "IDEAMORY POLICY",
    title: "서비스 이용약관",
    sections: [
      {
        heading: "1. 목적 및 서비스 제공",
        body: "Ideamory(이하 '서비스')는 사용자의 메모를 0.1초 만에 캡처하고 AI 기반 자동 분류, 링크 미리보기(OGP), 문맥 하이브리드 검색을 제공하는 초경량 지식 서재 플랫폼입니다.",
      },
      {
        heading: "2. 익명 게스트 및 소셜 계정 연동",
        body: "사용자는 회원가입 없이 익명 게스트 세션으로 즉시 서비스를 이용할 수 있으며, 소셜 계정 연동 시 기존 게스트 메모 및 카테고리가 정식 계정으로 100% 이관됩니다.",
      },
      {
        heading: "3. 데이터 삭제 및 보관 정책",
        body: "휴지통으로 이동한 메모는 30일간 보관 후 자동 영구 삭제되며, 게스트 데이터 초기화 또는 회원탈퇴 시 모든 메모·카테고리·임베딩 데이터는 즉시 완전 파기됩니다.",
      },
    ],
  },
  privacy: {
    kicker: "IDEAMORY POLICY",
    title: "개인정보 처리방침",
    sections: [
      {
        heading: "1. 최소 수집 원칙 (Zero-Profile)",
        body: "서비스는 프로필 사진이나 불필요한 개인정보를 화면에 노출하거나 수집하지 않으며, 익명 게스트 토큰 또는 소셜 인증 식별자(UUID)만을 통해 소유권을 격리합니다.",
      },
      {
        heading: "2. AI 파이프라인 처리 고지",
        body: "사용자가 저장한 메모 본문은 자동 카테고리 분류, 768차원 시맨틱 임베딩 벡터 생성 및 연관 메모 추천을 위해 Google Gemini API로 전송되어 처리됩니다.",
      },
      {
        heading: "3. 파기 절차 및 사용자 권리",
        body: "사용자는 언제든지 사이드바 드로어에서 게스트 데이터 초기화 또는 회원탈퇴를 요청할 수 있으며, 요청 즉시 단일 트랜잭션으로 모든 데이터가 영구 파기됩니다.",
      },
    ],
  },
};

/**
 * 1-Depth 인앱 서비스 이용약관 및 개인정보 처리방침 오버레이 뷰입니다.
 * `main` 브랜치 원본 약관 조항을 V32 Warm Paper 카드 레이아웃으로 렌더링합니다.
 */
export function LegalOverlayView({ type }: { type: "terms" | "privacy" }) {
  const doc = LEGAL_DOCUMENTS[type];

  return (
    <main className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full space-y-4">
      <div className="bg-[#EDE7DC]/70 rounded-2xl p-5 space-y-4 text-[13px] leading-[21px] text-[#2E2620]/80">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#437273] uppercase">
            {doc.kicker}
          </p>
          <h3 className="font-editorial text-[16px] font-semibold text-[#2E2620] mt-1">
            {doc.title}
          </h3>
        </div>

        <div className="space-y-3.5">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-1">
              <h4 className="text-[13px] font-semibold text-[#2E2620]">
                {section.heading}
              </h4>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
