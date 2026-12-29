"use client";

import { AlertTriangle } from "lucide-react";

const ICON_STROKE = 1.25;

export interface GuestResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * 게스트 데이터 초기화 전 최종 확인을 요청하는 모달입니다.
 */
export function GuestResetModal({
  open,
  onCancel,
  onConfirm,
}: GuestResetModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={onCancel}
      className="absolute inset-0 z-[58] bg-[#2E2620]/25 flex items-center justify-center p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="tactile-card w-full max-w-[320px] rounded-[22px] p-5 space-y-4 animate-pill-up"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#B54A3E]/10 text-[#B54A3E] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" strokeWidth={ICON_STROKE} />
          </div>
          <div className="space-y-1">
            <h3 className="font-editorial text-[15px] font-semibold text-[#2E2620]">
              게스트 데이터 초기화
            </h3>
            <p className="text-[12.5px] leading-[19px] text-[#2E2620]/65">
              기기에 보관 중인 모든 메모와 연결 정보가 즉시 삭제되고 초기
              상태로 재설정됩니다.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="py-2 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[12.5px] font-medium text-[#2E2620]"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="py-2 rounded-xl bg-[#B54A3E] hover:bg-[#A03E33] text-[12.5px] font-medium text-[#FDFBF7]"
          >
            초기화
          </button>
        </div>
      </div>
    </div>
  );
}
