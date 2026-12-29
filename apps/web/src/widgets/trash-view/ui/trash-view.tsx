"use client";

import { RotateCcw } from "lucide-react";
import type { MemoItem } from "@/entities/memo";

const ICON_STROKE = 1.25;

export interface TrashViewProps {
  trashedMemos: MemoItem[];
  onRestore: (memoId: string) => void;
  onPermanentDelete: (memoId: string) => void;
}

/**
 * 휴지통 서브스크린입니다.
 * 삭제된 메모의 원래 카테고리 복구 및 개별 영구 삭제를 지원합니다.
 */
export function TrashView({
  trashedMemos,
  onRestore,
  onPermanentDelete,
}: TrashViewProps) {
  return (
    <main className="flex-1 overflow-y-auto w-full">
      <div className="w-full max-w-2xl mx-auto px-4 pb-36 pt-2">
        {trashedMemos.length === 0 ? (
          <div className="py-16 text-center text-[13.5px] text-[#2E2620]/45">
            휴지통이 비어 있습니다.
          </div>
        ) : (
          trashedMemos.map((memo) => (
            <div
              key={memo.id}
              className="py-3.5 border-b border-[#2E2620]/[0.07] flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-[21px] text-[#2E2620]/70">
                  {memo.content}
                </p>
                <div className="mt-1.5 text-[11.5px] text-[#2E2620]/45 flex items-center gap-2">
                  <span>{memo.category || "미분류"}</span>
                  <span>·</span>
                  <span className="tabular-nums">{memo.deletedAt} 삭제</span>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onRestore(memo.id)}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#2E2620] bg-[#EDE7DC] hover:bg-[#E4DCCE] rounded-lg flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                  복구
                </button>
                <button
                  type="button"
                  onClick={() => onPermanentDelete(memo.id)}
                  aria-label="영구 삭제"
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#B54A3E] bg-[#B54A3E]/10 hover:bg-[#B54A3E]/15 rounded-lg transition-colors"
                >
                  영구 삭제
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
