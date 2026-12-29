"use client";

import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, WifiOff } from "lucide-react";
import { useNetworkStatus } from "@/shared/lib/network/use-network-status";

const ICON_STROKE = 1.25;

interface OfflineBoundaryProps {
  children: ReactNode;
}

/**
 * 네트워크 단절(`navigator.onLine === false`) 감지 시 웹뷰 기본 에러 페이지 대신
 * Ideamory V32 Warm Paper & Espresso Ink 톤앤매너에 맞춘 오프라인 안내 화면을 노출합니다.
 */
export function OfflineBoundary({ children }: OfflineBoundaryProps) {
  const { isOnline, recheckConnection } = useNetworkStatus();
  const queryClient = useQueryClient();

  if (isOnline) {
    return <>{children}</>;
  }

  const handleRetry = () => {
    const online = recheckConnection();
    if (online) {
      void queryClient.invalidateQueries();
    }
  };

  return (
    <main
      role="alert"
      aria-live="assertive"
      className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-8 text-center bg-[#F7F3EC] text-[#2E2620]"
    >
      <div className="relative mb-6 grid place-items-center">
        <img
          src="/ideamory-app-icon.png"
          alt="Ideamory 로고"
          className="w-20 h-20 rounded-[22px] object-cover opacity-55 border border-[#2E2620]/15"
        />
        <span className="absolute -right-2 -bottom-2 w-8 h-8 rounded-full grid place-items-center bg-[#FDFBF7] border border-[#2E2620]/15 shadow-[0_2px_0_#2E2620] text-[#437273]">
          <WifiOff className="w-4 h-4" strokeWidth={ICON_STROKE} aria-hidden="true" />
        </span>
      </div>

      <h1 className="font-editorial text-[20px] font-semibold tracking-[-0.02em] text-[#2E2620] m-0">
        인터넷 연결이 원활하지 않습니다
      </h1>
      <p className="mt-2.5 mb-7 max-w-[290px] text-[13px] leading-[20px] text-[#2E2620]/60">
        네트워크 연결 상태를 확인한 뒤 다시 시도해 주세요.
      </p>

      <button
        type="button"
        onClick={handleRetry}
        className="tactile-card tactile-press inline-flex items-center gap-2 h-11 px-6 rounded-full text-[13.5px] font-semibold text-[#2E2620]"
      >
        <RefreshCw className="w-4 h-4 text-[#437273]" strokeWidth={1.5} aria-hidden="true" />
        다시 시도
      </button>
    </main>
  );
}
