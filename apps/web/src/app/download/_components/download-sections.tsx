"use client";

import Link from "next/link";
import {
  BookOpen,
  Download,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import {
  APK_DOWNLOAD_HREF,
  APK_FILE_NAME,
  APK_VERSION,
  DOWNLOAD_HIGHLIGHT_FEATURES,
  type DownloadHighlightFeature,
} from "./download-data";

function renderHighlightIcon(id: DownloadHighlightFeature["id"]) {
  switch (id) {
    case "share-intent":
      return <Share2 className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />;
    case "zero-splash":
      return <Zap className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />;
    case "offline-and-back":
      return <WifiOff className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />;
  }
}

const INSTALL_STEPS = [
  {
    step: "1",
    title: "APK 파일 내려받기",
    description: "위의 [APK 다운로드] 버튼을 눌러 설치 파일을 저장합니다.",
  },
  {
    step: "2",
    title: "출처를 알 수 없는 앱 허용",
    description:
      "설치 안내 팝업이 뜨면 설정에서 현재 브라우저의 앱 설치 권한을 1회 허용해 주세요.",
  },
  {
    step: "3",
    title: "공유하기(Share Intent) 바로 쓰기",
    description:
      "유튜브·브라우저·SNS에서 공유하기 ➔ Ideamory를 선택하면 하단 썸존에 즉시 입력됩니다.",
  },
] as const;

/**
 * `/download` 페이지 본문(V32 Warm Paper 스타일)입니다.
 */
export function DownloadContentSection() {
  return (
    <div className="space-y-8">
      {/* Hero Card */}
      <section className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-3xl px-6 py-8 text-center shadow-[0_6px_24px_rgba(46,38,32,0.05)]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#437273]/10 text-[#437273] text-[11px] font-semibold">
          <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>Capacitor Android · v{APK_VERSION}</span>
        </div>

        <div className="mt-6 flex justify-center">
          <div className="w-24 h-24 rounded-[26px] bg-[#F7F3EC] border border-[#2E2620]/10 p-2.5 flex items-center justify-center shadow-[0_8px_20px_rgba(46,38,32,0.08)]">
            <img
              src="/ideamory-app-icon.png"
              alt="Ideamory Android 앱 아이콘"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <h1 className="font-editorial mt-5 text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] leading-[1.35] text-[#2E2620]">
          주머니 속 0.1초 기억 캐시,
          <br />
          <span className="text-[#437273]">Ideamory Android</span>
        </h1>

        <p className="mt-3 max-w-md mx-auto text-[13.5px] leading-[21px] text-[#2E2620]/65">
          웹 브라우저뿐만 아니라 유튜브·인스타·뉴스 앱에서{" "}
          <strong className="font-semibold text-[#2E2620]">공유하기</strong> 한 번으로
          생각과 링크를 즉시 담아보세요.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a
            href={APK_DOWNLOAD_HREF}
            download={APK_FILE_NAME}
            className="w-full sm:w-auto h-11 px-6 rounded-full bg-[#2E2620] text-[#FDFBF7] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#2E2620]/90 active:scale-[0.98] transition-all"
          >
            <Download className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span>APK 다운로드 (v{APK_VERSION})</span>
          </a>

          <Link
            href="/guide"
            className="w-full sm:w-auto h-11 px-5 rounded-full bg-[#EDE7DC]/80 border border-[#2E2620]/10 text-[#2E2620] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#EDE7DC] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />
            <span>사용 가이드 보기</span>
          </Link>
        </div>

        <p className="mt-3 text-[11.5px] text-[#2E2620]/45">
          파일명: <code className="font-mono">{APK_FILE_NAME}</code> · Android 8.0 이상 지원
        </p>
      </section>

      {/* Native 3 Core Features */}
      <section className="space-y-3">
        <h2 className="text-[11px] font-semibold tracking-[0.06em] text-[#2E2620]/45 uppercase px-1">
          Android 네이티브 핵심 기능
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DOWNLOAD_HIGHLIGHT_FEATURES.map((item) => (
            <div
              key={item.id}
              className="bg-[#EDE7DC]/60 border border-[#2E2620]/[0.07] rounded-2xl p-4 space-y-2 text-left"
            >
              <div className="w-8 h-8 rounded-xl bg-[#FDFBF7] border border-[#2E2620]/10 flex items-center justify-center">
                {renderHighlightIcon(item.id)}
              </div>
              <h3 className="text-[13.5px] font-semibold text-[#2E2620]">
                {item.title}
              </h3>
              <p className="text-[12.5px] leading-[19px] text-[#2E2620]/65">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Install Steps */}
      <section className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="text-[14px] font-semibold text-[#2E2620]">
            APK 직접 설치 안내
          </h2>
        </div>

        <ol className="space-y-3">
          {INSTALL_STEPS.map((item) => (
            <li key={item.step} className="flex items-start gap-3">
              <span className="shrink-0 w-5 h-5 rounded-full bg-[#437273]/15 text-[#437273] text-[11px] font-bold flex items-center justify-center mt-0.5">
                {item.step}
              </span>
              <div className="space-y-0.5">
                <p className="text-[13px] font-medium text-[#2E2620]">
                  {item.title}
                </p>
                <p className="text-[12.5px] leading-[18.5px] text-[#2E2620]/60">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="pt-2 border-t border-[#2E2620]/[0.07] flex items-center gap-2 text-[12px] text-[#2E2620]/55">
          <ShieldCheck className="w-4 h-4 text-[#437273] shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>설치 후 게스트 모드로 즉시 시작하며, 소셜 연동 시 기존 메모가 그대로 이어집니다.</span>
        </div>
      </section>
    </div>
  );
}
