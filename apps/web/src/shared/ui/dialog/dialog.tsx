"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, CircleAlert, TriangleAlert } from "lucide-react";
import type { FeedbackModalState } from "../../lib/feedback/use-feedback";

const ICON_STROKE = 1.25;

interface FeedbackDialogProps {
  /** 현재 표시할 모달 상태 (null이면 닫힘) */
  modal: FeedbackModalState | null;
  /** 모달 닫기 요청 콜백 */
  onClose: () => void;
}

/**
 * WAI-ARIA 접근성(포커스 트랩, ESC 키 닫기, 스크린 리더 레이블)을 준수하는
 * `@radix-ui/react-dialog` 기반 전역 피드백 다이얼로그입니다.
 *
 * V32 Warm Paper & Espresso Ink 디자인 시스템에 맞춰
 * 모바일(`< 768px`)에서는 하단 바텀시트로, 데스크톱(`>= 768px`)에서는 중앙 모달로 렌더링됩니다.
 */
export function FeedbackDialog({ modal, onClose }: FeedbackDialogProps) {
  const isOpen = modal !== null;

  const handleOpenChange = (open: boolean) => {
    if (!open && modal) {
      if (modal.kind === "confirm" || modal.kind === "fatal") {
        modal.onCancel?.();
      }
      onClose();
    }
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      {modal && (
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-[#2E2620]/25 animate-backdrop-in" />
          <DialogPrimitive.Content
            onPointerDownOutside={(event) => {
              if (modal.kind === "fatal" || modal.kind === "confirm") {
                event.preventDefault();
              }
            }}
            className="fixed inset-0 z-[81] flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none focus:outline-none"
          >
            <div className="pointer-events-auto tactile-card w-full rounded-t-[24px] md:rounded-[22px] md:max-w-[360px] p-5 pb-7 md:pb-5 space-y-4 animate-sheet-up md:animate-modal-in">
              {/* Mobile Sheet Handle */}
              <div className="w-9 h-1 rounded-full bg-[#2E2620]/15 mx-auto -mt-1 mb-1 md:hidden" />

              <div className="flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    modal.kind === "fatal" ||
                    (modal.kind === "confirm" && modal.destructive !== false)
                      ? "bg-[#B54A3E]/10 text-[#B54A3E]"
                      : "bg-[#E6EFEF] text-[#437273]"
                  }`}
                >
                  {modal.kind === "fatal" ? (
                    <CircleAlert className="w-4 h-4" strokeWidth={ICON_STROKE} />
                  ) : modal.kind === "confirm" ? (
                    <TriangleAlert
                      className="w-4 h-4"
                      strokeWidth={ICON_STROKE}
                    />
                  ) : (
                    <Check className="w-4 h-4" strokeWidth={ICON_STROKE} />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <DialogPrimitive.Title asChild>
                    <h2 className="font-editorial text-[15.5px] font-semibold tracking-[-0.02em] text-[#2E2620] leading-snug">
                      {modal.title}
                    </h2>
                  </DialogPrimitive.Title>

                  <DialogPrimitive.Description asChild>
                    <p className="text-[12.5px] leading-[19px] text-[#2E2620]/65 whitespace-pre-line">
                      {modal.description}
                      {modal.kind === "fatal" && modal.traceId && (
                        <>
                          {"\n"}
                          <span className="inline-block mt-1 text-[11px] font-mono text-[#2E2620]/45">
                            Trace ID: {modal.traceId.slice(0, 8)}
                          </span>
                        </>
                      )}
                    </p>
                  </DialogPrimitive.Description>
                </div>
              </div>

              <div
                className={
                  modal.kind === "alert" ? "flex" : "grid grid-cols-2 gap-2"
                }
              >
                {modal.kind === "confirm" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => modal.onCancel?.()}
                      className="py-2.5 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[13px] font-medium text-[#2E2620] transition-colors"
                    >
                      {modal.cancelLabel ?? "취소"}
                    </button>
                    <button
                      type="button"
                      onClick={() => modal.onConfirm?.()}
                      className={`py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                        modal.destructive !== false
                          ? "bg-[#B54A3E] hover:bg-[#A03E33] text-[#FDFBF7]"
                          : "bg-[#2E2620] hover:bg-[#2E2620]/90 text-[#F7F3EC]"
                      }`}
                    >
                      {modal.confirmLabel ?? "확인"}
                    </button>
                  </>
                ) : modal.kind === "fatal" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => modal.onCancel?.()}
                      className="py-2.5 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[13px] font-medium text-[#2E2620] transition-colors"
                    >
                      {modal.cancelLabel ?? "홈으로 이동"}
                    </button>
                    <button
                      type="button"
                      onClick={() => modal.onConfirm?.()}
                      className="py-2.5 rounded-xl bg-[#2E2620] hover:bg-[#2E2620]/90 text-[13px] font-medium text-[#F7F3EC] transition-colors"
                    >
                      {modal.confirmLabel ?? "다시 시도"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => modal.onConfirm?.()}
                    className="w-full py-2.5 rounded-xl bg-[#2E2620] hover:bg-[#2E2620]/90 text-[13px] font-medium text-[#F7F3EC] transition-colors"
                  >
                    {modal.confirmLabel ?? "확인"}
                  </button>
                )}
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </DialogPrimitive.Root>
  );
}
