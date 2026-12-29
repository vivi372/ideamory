"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Smartphone, Sparkles } from "lucide-react";
import { IdeamoryWordmark } from "@/shared/ui";
import { GuideHero } from "./_components/guide-hero";
import { GuideFeatureSections } from "./_components/guide-feature-sections";

/**
 * Ideamory 온보딩 인터랙티브 사용 가이드 조합 컴포넌트입니다.
 * V32 Warm Paper & Espresso Ink 디자인 시스템으로 구성됩니다.
 */
export default function GuideExperience() {
  const router = useRouter();

  const handleReturnToApp = () => {
    if (window.opener && !window.opener.closed) {
      window.opener.focus();
      window.close();
      return;
    }
    router.push("/");
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F3EC] text-[#2E2620] flex flex-col">
      <header className="sticky top-0 z-20 h-12 bg-[#F7F3EC]/95 backdrop-blur-sm border-b border-[#2E2620]/[0.07] px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handleReturnToApp}
          aria-label="메인 타임라인으로 돌아가기"
          className="p-1.5 -ml-1.5 text-[#2E2620]/65 hover:text-[#2E2620] transition-colors"
        >
          <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={handleReturnToApp}
          aria-label="Ideamory 메인으로 돌아가기"
          className="flex items-center"
        >
          <IdeamoryWordmark className="h-[20px] w-auto" />
        </button>

        <span className="text-[10.5px] font-semibold tracking-[0.08em] text-[#437273] uppercase">
          GUIDE
        </span>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pb-16">
        <GuideHero />
        <GuideFeatureSections />

        <section className="mt-8 bg-[#FDFBF7] border border-[#2E2620]/10 rounded-3xl p-6 text-center space-y-4">
          <Sparkles className="w-5 h-5 text-[#437273] mx-auto" strokeWidth={1.5} />
          <p className="font-editorial text-[17px] leading-[26px] text-[#2E2620]">
            생각이 떠오르면,
            <br />
            <span className="text-[#437273]">나머지는 Ideamory가 이어갈게요.</span>
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleReturnToApp}
              className="w-full sm:w-auto h-10 px-6 rounded-full bg-[#2E2620] text-[#FDFBF7] text-[13px] font-medium hover:bg-[#2E2620]/90 active:scale-[0.98] transition-all"
            >
              지금 메모 시작하기
            </button>
            <Link
              href="/download"
              className="w-full sm:w-auto h-10 px-5 rounded-full bg-[#EDE7DC]/80 border border-[#2E2620]/10 text-[#2E2620] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#EDE7DC] transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#437273]" strokeWidth={1.5} />
              <span>Android 앱 받기</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
