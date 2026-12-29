"use client";

import { MoreHorizontal, Pencil, X } from "lucide-react";
import type { MemoResponseDto } from "@ideamory/api-spec";
import { useKnowledgeGraphData } from "../model/use-knowledge-graph-data";
import { KnowledgeGraphCanvas } from "./knowledge-graph-canvas";

const ICON_STROKE = 1.25;

export interface EditorialKnowledgeGraphViewProps {
  isMobileView: boolean;
  enabled: boolean;
  threshold: number;
  categoryId: string | null;
  focusedId: string | null;
  hasOmnibarPill: boolean;
  onFocusNode: (memoId: string) => void;
  onClearFocus: () => void;
  onEditMemo: (memo: MemoResponseDto) => void;
  onOpenActions: (memoId: string) => void;
}

/**
 * 실제 백엔드 REST API(`useKnowledgeGraphData`)와 연동된
 * V32 에디토리얼 톤앤매너 지식망 뷰 위젯입니다.
 * 드로어의 카테고리 필터(`categoryId`)가 피드 모드와 동일하게 연동되며,
 * `react-force-graph-2d` Canvas + 인터랙티브 미니맵 + 하단 상세 카드를 렌더링합니다.
 */
export function EditorialKnowledgeGraphView({
  isMobileView,
  enabled,
  threshold,
  categoryId,
  focusedId,
  hasOmnibarPill,
  onFocusNode,
  onClearFocus,
  onEditMemo,
  onOpenActions,
}: EditorialKnowledgeGraphViewProps) {
  const { graphData, memoById, isLoading } = useKnowledgeGraphData({
    enabled,
    threshold,
    categoryId,
  });

  const focusedMemo = focusedId ? memoById.get(focusedId) ?? null : null;

  return (
    <div
      data-no-swipe="true"
      className="relative flex-1 w-full bg-[#F7F3EC] overflow-hidden select-none"
    >
      {isLoading ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="tactile-card rounded-2xl px-6 py-4 flex flex-col items-center gap-3 min-w-[200px]">
            <div className="flex items-center gap-1.5 h-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-1" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#437273] ink-dot-2" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-3" />
            </div>
            <span className="text-[12.5px] font-medium text-[#2E2620]/80">
              메모 연결망 그리는 중...
            </span>
          </div>
        </div>
      ) : graphData.nodes.length === 0 ? (
        <div className="w-full h-full flex items-center justify-center text-[13.5px] text-[#2E2620]/45">
          연결망에 표시할 메모가 없습니다.
        </div>
      ) : (
        <KnowledgeGraphCanvas
          graphData={graphData}
          focusedNodeId={focusedId}
          onFocusNode={onFocusNode}
          onClearFocus={onClearFocus}
        />
      )}

      {/* Compact Node Detail Card */}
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
