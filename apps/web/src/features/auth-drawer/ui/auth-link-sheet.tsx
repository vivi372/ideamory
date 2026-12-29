"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { MockAuthProvider } from "@/shared/api/mock";

const ICON_STROKE = 1.25;

export interface AuthLinkSheetProps {
  isMobileView: boolean;
  authProvider: MockAuthProvider;
  onClose: () => void;
  onSelectAuth: (provider: MockAuthProvider) => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

/**
 * 카카오·Google·GitHub 공식 브랜드 버튼 가이드라인을 준수하는
 * 1-Depth 소셜 계정 연동 바텀시트입니다.
 */
export function AuthLinkSheet({
  isMobileView,
  authProvider,
  onClose,
  onSelectAuth,
  onOpenTerms,
  onOpenPrivacy,
}: AuthLinkSheetProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleRequestClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(onClose, 250);
  };

  return (
    <div
      onClick={handleRequestClose}
      className={`absolute inset-0 z-[55] bg-[#2E2620]/25 flex justify-center ${
        isMobileView ? "items-end p-0" : "items-center p-4"
      } ${isClosing ? "animate-backdrop-out" : "animate-backdrop-in"}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`tactile-card w-full p-5 space-y-4 ${
          isMobileView
            ? `rounded-t-[24px] ${isClosing ? "animate-sheet-down" : "animate-sheet-up"}`
            : `max-w-sm rounded-[22px] ${isClosing ? "animate-modal-out" : "animate-modal-in"}`
        }`}
      >
        {isMobileView && (
          <div className="w-9 h-1 rounded-full bg-[#2E2620]/15 mx-auto -mt-1 mb-1" />
        )}

        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-editorial text-[16px] font-semibold tracking-[-0.02em] text-[#2E2620]">
              데이터 백업 및 연동
            </h3>
            <p className="text-[12px] text-[#2E2620]/55 mt-1">
              프로필 사진과 이메일 없이 기록만 안전하게 동기화합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="닫기"
            className="p-1 text-[#2E2620]/50 hover:text-[#2E2620]"
          >
            <X className="w-4 h-4" strokeWidth={ICON_STROKE} />
          </button>
        </div>

        <div className="space-y-2.5 pt-1">
          {/* Kakao Official Brand Button */}
          <button
            type="button"
            onClick={() => onSelectAuth("kakao")}
            className="relative w-full h-12 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] active:scale-[0.99] text-[rgba(0,0,0,0.85)] text-[14px] font-medium flex items-center justify-center gap-2.5 transition-all"
          >
            <svg
              viewBox="0 0 18 18"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#000000"
                d="M9 1.5C4.58 1.5 1 4.28 1 7.7c0 2.22 1.48 4.17 3.72 5.27l-.95 3.48c-.08.3.26.54.52.37l4.14-2.74c.19.01.38.02.57.02 4.42 0 8-2.78 8-6.2S13.42 1.5 9 1.5z"
              />
            </svg>
            <span>카카오로 계속하기</span>
            {authProvider === "kakao" && (
              <span className="absolute right-3.5 inline-flex items-center gap-1 text-[11px] font-semibold text-black/70">
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                연동됨
              </span>
            )}
          </button>

          {/* Google Official Brand Button */}
          <button
            type="button"
            onClick={() => onSelectAuth("google")}
            className="relative w-full h-12 rounded-xl bg-[#FFFFFF] hover:bg-[#F8F9FA] active:scale-[0.99] border border-[#747775] text-[#1F1F1F] text-[14px] font-medium flex items-center justify-center gap-2.5 transition-all"
          >
            <svg
              viewBox="0 0 18 18"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
              />
              <path
                fill="#34A853"
                d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
              />
              <path
                fill="#FBBC05"
                d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
              />
              <path
                fill="#EA4335"
                d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
              />
            </svg>
            <span>Google로 계속하기</span>
            {authProvider === "google" && (
              <span className="absolute right-3.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#437273]">
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                연동됨
              </span>
            )}
          </button>

          {/* GitHub Official Brand Button */}
          <button
            type="button"
            onClick={() => onSelectAuth("github")}
            className="relative w-full h-12 rounded-xl bg-[#24292F] hover:bg-[#1B1F23] active:scale-[0.99] text-[#FFFFFF] text-[14px] font-medium flex items-center justify-center gap-2.5 transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#FFFFFF"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>GitHub로 계속하기</span>
            {authProvider === "github" && (
              <span className="absolute right-3.5 inline-flex items-center gap-1 text-[11px] font-semibold text-white/80">
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                연동됨
              </span>
            )}
          </button>
        </div>

        {authProvider !== "guest" && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => onSelectAuth("guest")}
              className="text-[12px] font-medium text-[#2E2620]/55 hover:text-[#B54A3E] underline underline-offset-2 transition-colors"
            >
              연동 해제 (게스트 모드)
            </button>
          </div>
        )}

        <div className="pt-2.5 border-t border-[#2E2620]/[0.07] flex items-center justify-center gap-4 text-[11.5px] text-[#2E2620]/50">
          <button
            type="button"
            onClick={onOpenTerms}
            className="hover:text-[#2E2620]"
          >
            서비스 이용약관
          </button>
          <span className="text-[#2E2620]/20">·</span>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="hover:text-[#2E2620]"
          >
            개인정보 처리방침
          </button>
        </div>
      </div>
    </div>
  );
}
