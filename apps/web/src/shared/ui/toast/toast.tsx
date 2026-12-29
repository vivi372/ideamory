"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import { Check, CircleAlert, TriangleAlert, X } from "lucide-react";
import type {
  FeedbackToastItem,
  ToastKind,
} from "../../lib/feedback/use-feedback";

const ICON_STROKE = 1.5;

interface FeedbackToastViewportProps {
  /** 화면에 표시할 활성 토스트 목록 */
  toasts: FeedbackToastItem[];
  /** 토스트 닫힘 시 호출되는 콜백 */
  onDismiss: (id: string) => void;
}

const TOAST_ICON_MAP: Record<ToastKind, typeof Check> = {
  info: Check,
  warn: TriangleAlert,
  error: CircleAlert,
};

const TOAST_STYLE_MAP: Record<ToastKind, string> = {
  info: "bg-[#2E2620] text-[#F7F3EC] border-[#2E2620]",
  warn: "bg-[#FDFBF7] text-[#2E2620] border-[#D98B38]/45 shadow-[0_3px_0_#2E2620]",
  error:
    "bg-[#FDFBF7] text-[#B54A3E] border-[#B54A3E]/40 shadow-[0_3px_0_#B54A3E]",
};

/**
 * WAI-ARIA 접근성을 준수하는 `@radix-ui/react-toast` 기반 전역 토스트 뷰포트입니다.
 * V32 Warm Paper & Espresso Ink 디자인 톤앤매너에 맞춰 렌더링됩니다.
 */
export function FeedbackToastViewport({
  toasts,
  onDismiss,
}: FeedbackToastViewportProps) {
  return (
    <ToastPrimitive.Provider swipeDirection="right" duration={3000}>
      {toasts.map((toast) => {
        const Icon = TOAST_ICON_MAP[toast.kind];
        return (
          <ToastPrimitive.Root
            key={toast.id}
            duration={toast.duration ?? 3000}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border text-[12px] font-medium max-w-[calc(100vw-32px)] animate-pill-up ${TOAST_STYLE_MAP[toast.kind]}`}
            onOpenChange={(open) => {
              if (!open) {
                onDismiss(toast.id);
              }
            }}
          >
            <Icon
              size={14}
              strokeWidth={ICON_STROKE}
              className="shrink-0"
              aria-hidden="true"
            />
            <ToastPrimitive.Description asChild>
              <span className="truncate">{toast.message}</span>
            </ToastPrimitive.Description>
            <ToastPrimitive.Close asChild>
              <button
                type="button"
                aria-label="알림 닫기"
                className="ml-1 opacity-60 hover:opacity-100 shrink-0"
              >
                <X size={13} strokeWidth={ICON_STROKE} />
              </button>
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        );
      })}
      <ToastPrimitive.Viewport className="fixed top-14 left-1/2 -translate-x-1/2 z-[95] flex flex-col items-center gap-2 m-0 p-0 list-none max-w-[calc(100vw-32px)] outline-none" />
    </ToastPrimitive.Provider>
  );
}
