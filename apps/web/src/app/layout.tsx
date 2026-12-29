import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { TauriDesktopShell } from "@/widgets/desktop-shell";
import { OfflineBoundary } from "@/widgets/offline-view";
import { BackButtonProvider } from "./providers/back-button-provider";
import { FeedbackProvider } from "./providers/feedback-provider";
import { QueryProvider } from "./providers/query-provider";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Hahmlet:wght@500;600;700&family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap";

export const metadata: Metadata = {
  title: "Ideamory — 생각을 담는 기억 캐시",
  description:
    "떠오른 순간, 정리하지 말고 그대로. Ideamory는 당신의 생각을 위한 초경량 메모 서비스입니다.",
  icons: {
    icon: [{ url: "/ideamory-app-icon.png", type: "image/png" }],
    apple: "/ideamory-app-icon.png",
  },
  openGraph: {
    title: "Ideamory — 생각을 담는 기억 캐시",
    description:
      "떠오른 순간, 정리하지 말고 그대로. Ideamory는 당신의 생각을 위한 초경량 메모 서비스입니다.",
    images: [{ url: "/ideamory-guide-ogp.jpg", width: 1024, height: 1024 }],
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F7F3EC",
};

/**
 * Ideamory 루트 레이아웃입니다.
 * Google Fonts CSS(`Hahmlet` / `IBM Plex Sans KR`)로 한글 전체 유니코드 범위를 로드하고,
 * TanStack Query(`QueryProvider`), 브랜드 오프라인 안내 바운더리(`OfflineBoundary`),
 * 전역 피드백(`FeedbackProvider`), 안드로이드 물리 뒤로가기 계층 제어(`BackButtonProvider`)를 결합합니다.
 *
 * @param props 페이지 children
 * @returns HTML 루트 문서
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="font-body">
        <QueryProvider>
          <FeedbackProvider>
            <TauriDesktopShell>
              <OfflineBoundary>
                <BackButtonProvider>{children}</BackButtonProvider>
              </OfflineBoundary>
            </TauriDesktopShell>
          </FeedbackProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
