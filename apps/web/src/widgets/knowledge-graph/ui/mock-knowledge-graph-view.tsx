"use client";

import { useMemo } from "react";
import { MoreHorizontal, Pencil, X } from "lucide-react";
import {
  buildMockGraphData,
  type MemoItem,
  type RelationEdge,
} from "@/entities/memo";
import { KnowledgeGraphCanvas } from "./knowledge-graph-canvas";

const ICON_STROKE = 1.25;

export interface MockKnowledgeGraphViewProps {
  isMobileView: boolean;
  memos: MemoItem[];
  edges: RelationEdge[];
  threshold: number;
  revealed: boolean;
  focusedId: string | null;
  hasOmnibarPill: boolean;
  onFocusNode: (memoId: string) => void;
  onClearFocus: () => void;
  onEditMemo: (memo: MemoItem) => void;
  onOpenActions: (memoId: string) => void;
}

/**
 * `react-force-graph-2d` Canvas + 인터랙티브 미니맵 + 하단 상세 카드가 결합된
 * 1단계 Mock 단독 실행용 지식망 뷰 위젯입니다.
 */
export function MockKnowledgeGraphView({
  isMobileView,
  memos,
  edges,
  threshold,
  revealed,
  focusedId,
  hasOmnibarPill,
  onFocusNode,
  onClearFocus,
  onEditMemo,
  onOpenActions,
}: MockKnowledgeGraphViewProps) {
  const graphData = useMemo(
    () => buildMockGraphData(memos, edges, threshold),
    [memos, edges, threshold],
  );

  const focusedMemo = focusedId
    ? memos.find((m) => m.id === focusedId) || null
    : null;

  return (
    <div
      data-no-swipe="true"
      className={`relative flex-1 w-full bg-[#F7F3EC] overflow-hidden select-none transition-opacity duration-500 ${
        revealed ? "opacity-100" : "opacity-0"
      }`}
    >
      <KnowledgeGraphCanvas
        graphData={graphData}
        focusedNodeId={focusedId}
        onFocusNode={onFocusNode}
        onClearFocus={onClearFocus}
      />

      {/* Compact Node Detail Card (Glides above Omnibar / Clipboard Pill smoothly) */}
      {focusedMemo && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`tactile-card absolute z-20 rounded-[20px] p-4 animate-pill-up transition-[bottom] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isMobileView
              ? hasOmnibarPill
                ? "bottom-[122px] left-4 right-4"
                : "bottom-[82px] left-4 right-4"
              : hasOmnibarPill
                ? "right-6 bottom-[126px] w-[340px]"
                : "right-6 bottom-[86px] w-[340px]"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <button
              type="button"
              onClick={() => onEditMemo(focusedMemo)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EDE7DC]/85 hover:bg-[#EDE7DC] text-[11.5px] font-medium text-[#2E2620] transition-colors"
            >
              <Pencil
                className="w-3 h-3 text-[#2E2620]/70"
                strokeWidth={ICON_STROKE}
              />
              수정
            </button>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onOpenActions(focusedMemo.id)}
                aria-label="메모 관리"
                className="p-1 rounded-md text-[#2E2620]/55 hover:text-[#2E2620] hover:bg-[#EDE7DC]"
              >
                <MoreHorizontal className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              </button>
              <button
                type="button"
                onClick={onClearFocus}
                aria-label="닫기"
                className="p-1 text-[#2E2620]/50 hover:text-[#2E2620]"
              >
                <X className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              </button>
            </div>
          </div>
          <p className="text-[13px] leading-[20px] text-[#2E2620]">
            {focusedMemo.content}
          </p>
        </div>
      )}
    </div>
  );
}
