import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IdeamoryWordmark } from "@/shared/ui";
import { DownloadContentSection } from "./_components/download-sections";

export const metadata: Metadata = {
  title: "Ideamory Android 다운로드 — 주머니 속 0.1초 기억 캐시",
  description:
    "Capacitor 기반 Ideamory Android 앱(APK)을 다운로드하고 외부 앱 공유하기(Share Intent)로 0.1초 만에 메모를 저장해 보세요.",
};

/**
 * Ideamory Android(Capacitor) 앱 배포 및 실기기 설치 안내 페이지(`/download`)입니다.
 * V32 Warm Paper & Espresso Ink 디자인 시스템을 그대로 적용합니다.
 */
export default function DownloadPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F7F3EC] text-[#2E2620] flex flex-col">
      <header className="sticky top-0 z-20 h-12 bg-[#F7F3EC]/95 backdrop-blur-sm border-b border-[#2E2620]/[0.07] px-4 flex items-center justify-between">
        <Link
          href="/"
          aria-label="홈으로 돌아가기"
          className="p-1.5 -ml-1.5 text-[#2E2620]/65 hover:text-[#2E2620] transition-colors"
        >
          <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </Link>

        <Link href="/" aria-label="Ideamory 홈" className="flex items-center">
          <IdeamoryWordmark className="h-[20px] w-auto" />
        </Link>

        <span className="text-[10.5px] font-semibold tracking-[0.08em] text-[#437273] uppercase">
          ANDROID
        </span>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-8 pb-16">
        <DownloadContentSection />
      </main>
    </div>
  );
}
