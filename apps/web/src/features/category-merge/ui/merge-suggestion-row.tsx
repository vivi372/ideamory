"use client";

import { GitMerge, X } from "lucide-react";

const ICON_STROKE = 1.25;

export interface MergeSuggestionRowProps {
  sourceName: string;
  targetName: string;
  isMerging: boolean;
  onMerge: () => void;
  onDismiss: () => void;
}

/**
 * 드로어 하단에 노출되는 유사 카테고리 병합 제안 카드입니다.
 * `[합치기]` 클릭 시 확인/되돌리기 없이 즉시 액체 병합을 실행하며,
 * `[×]` 클릭 시 제안을 영구 소멸시킵니다.
 */
export function MergeSuggestionRow({
  sourceName,
  targetName,
  isMerging,
  onMerge,
  onDismiss,
}: MergeSuggestionRowProps) {
  return (
    <div className="bg-[#EDE7DC]/75 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
      <div className="min-w-0 flex items-center gap-2 text-[12px] text-[#2E2620]/75">
        <GitMerge
          className="w-3.5 h-3.5 text-[#2E2620]/50 shrink-0"
          strokeWidth={ICON_STROKE}
        />
        <span className="truncate">
          <strong className="font-medium text-[#2E2620]">‘{sourceName}’</strong>
          을{" "}
          <strong className="font-medium text-[#2E2620]">‘{targetName}’</strong>
          로 합치기
        </span>
      </div>
      <div className="shrink-0 flex items-center gap-1">
        <button
          type="button"
          disabled={isMerging}
          onClick={onMerge}
          className="px-2.5 py-1 rounded-lg bg-[#FDFBF7] text-[11.5px] font-medium text-[#2E2620] hover:bg-[#F3EEE6] active:scale-95 transition-all"
        >
          합치기
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="제안 삭제"
          title="제안 삭제"
          className="p-1 rounded-lg text-[#2E2620]/45 hover:text-[#2E2620] hover:bg-[#E4DCCE] transition-colors"
        >
          <X className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
        </button>
      </div>
    </div>
  );
}
