"use client";

import { RotateCcw } from "lucide-react";
import type { MemoResponseDto } from "@ideamory/api-spec";
import { formatMemoTimestamp } from "@/entities/memo";

const ICON_STROKE = 1.25;

export interface TrashViewProps {
  trashedMemos: MemoResponseDto[];
  isLoading?: boolean;
  onRestore: (memoId: string) => void;
}

/**
 * 30일 휴지통 서브스크린입니다.
 * 백엔드 API 스펙에 맞춰 원클릭 `[복구]`(`POST /api/v1/memos/:id/restore`)만 제공하며,
 * 영구 삭제는 백엔드 30일 만료 스케줄러가 전담합니다.
 */
export function TrashView({
  trashedMemos,
  isLoading = false,
  onRestore,
}: TrashViewProps) {
  return (
    <main className="flex-1 overflow-y-auto w-full">
      <div className="w-full max-w-2xl mx-auto px-4 pb-36 pt-2">
        {isLoading ? (
          <div className="divide-y divide-[#2E2620]/[0.06]">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="py-4 space-y-2.5 animate-pulse">
                <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[80%]" />
                <div className="h-3 bg-[#EDE7DC]/70 rounded-md w-[40%]" />
              </div>
            ))}
          </div>
        ) : trashedMemos.length === 0 ? (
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
                <p className="text-[14px] leading-[21px] text-[#2E2620]/70 whitespace-pre-wrap break-words">
                  {memo.content}
                </p>
                <div className="mt-1.5 text-[11.5px] text-[#2E2620]/45 flex items-center gap-2">
                  <span>{memo.categoryName || "미분류"}</span>
                  {memo.deletedAt && (
                    <>
                      <span>·</span>
                      <span className="tabular-nums">
                        {formatMemoTimestamp(memo.deletedAt)} 삭제
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="shrink-0 flex items-center">
                <button
                  type="button"
                  onClick={() => onRestore(memo.id)}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#2E2620] bg-[#EDE7DC] hover:bg-[#E4DCCE] rounded-lg flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                  복구
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
