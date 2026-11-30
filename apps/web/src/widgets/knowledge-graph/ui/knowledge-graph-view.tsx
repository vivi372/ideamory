"use client";

import { useMemo } from "react";
import { Network } from "lucide-react";
import { useViewModeStore } from "@/features/view-mode";
import { useKnowledgeGraphData } from "../model/use-knowledge-graph-data";
import { GraphNodeSheet } from "./graph-node-sheet";
import { GraphToolbar } from "./graph-toolbar";
import { KnowledgeGraphCanvas } from "./knowledge-graph-canvas";

export interface KnowledgeGraphViewProps {
  isBootstrapped: boolean;
}

/**
 * Zero-Effort AI 제텔카스텐 지식망 모드 전체 뷰 위젯입니다.
 * 상단 임계값/꼬리물기 툴바, 2D 포스 그래프 캔버스, 하단 1-Depth 미니 카드 시트를 통합합니다.
 */
export function KnowledgeGraphView({
  isBootstrapped,
}: KnowledgeGraphViewProps) {
  const threshold = useViewModeStore((state) => state.threshold);
  const focusedNodeId = useViewModeStore((state) => state.focusedNodeId);
  const focusNode = useViewModeStore((state) => state.focusNode);
  const clearFocus = useViewModeStore((state) => state.clearFocus);

  const { graphData, memoById, labelById, isLoading, isSyncingLinks } =
    useKnowledgeGraphData({
      enabled: isBootstrapped,
      threshold,
    });

  const focusedMemo = focusedNodeId
    ? (memoById.get(focusedNodeId) ?? null)
    : null;

  const focusedNode = useMemo(() => {
    if (!focusedNodeId) {
      return null;
    }
    return graphData.nodes.find((node) => node.id === focusedNodeId) ?? null;
  }, [focusedNodeId, graphData.nodes]);

  const focusedRelatedCount = focusedNode?.relatedCount ?? 0;

  if (isLoading) {
    return (
      <section
        className="knowledge-graph-view"
        aria-busy="true"
        aria-label="제텔카스텐 지식망 불러오는 중"
      >
        <div className="knowledge-graph-loading-stage">
          <svg
            className="knowledge-graph-loading-bg"
            viewBox="0 0 400 500"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <g className="knowledge-graph-loading-edges">
              <line x1="115" y1="150" x2="210" y2="215" />
              <line x1="210" y1="215" x2="295" y2="165" />
              <line x1="210" y1="215" x2="145" y2="305" />
              <line x1="210" y1="215" x2="275" y2="315" />
              <line x1="115" y1="150" x2="145" y2="305" />
              <line x1="295" y1="165" x2="275" y2="315" />
              <line x1="145" y1="305" x2="275" y2="315" />
            </g>
            <circle cx="115" cy="150" r="14" fill="#7CC6FE" opacity="0.55" />
            <circle cx="210" cy="215" r="20" fill="#E5A95C" opacity="0.72" />
            <circle cx="295" cy="165" r="12" fill="#9FE870" opacity="0.55" />
            <circle cx="145" cy="305" r="15" fill="#F0BE78" opacity="0.5" />
            <circle cx="275" cy="315" r="13" fill="#B59DF8" opacity="0.5" />
            <circle cx="72" cy="240" r="8" fill="#E5A95C" opacity="0.35" />
            <circle cx="330" cy="245" r="9" fill="#7CC6FE" opacity="0.35" />
          </svg>

          <div className="knowledge-graph-loading-card" role="status">
            <div className="knowledge-graph-loading-icon" aria-hidden="true">
              <Network size={22} />
            </div>
            <p className="knowledge-graph-loading-title">
              지식망을 엮는 중입니다
            </p>
            <p className="knowledge-graph-loading-sub">
              메모 간 의미 연결선을 계산하고 있어요
            </p>
            <div className="knowledge-graph-loading-bar" aria-hidden="true">
              <span />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (graphData.nodes.length === 0) {
    return (
      <section className="knowledge-graph-view">
        <div className="knowledge-graph-empty">
          아직 지식망에 표시할 메모가 없습니다. 아래 입력창에서 첫 메모를
          남겨보세요.
        </div>
      </section>
    );
  }

  return (
    <section
      className="knowledge-graph-view"
      aria-label="제텔카스텐 지식망 그래프"
    >
      <GraphToolbar
        nodeCount={graphData.nodes.length}
        linkCount={graphData.links.length}
        labelById={labelById}
      />

      {isSyncingLinks && (
        <span className="knowledge-graph-sync-badge">연결선 계산 중…</span>
      )}

      <KnowledgeGraphCanvas
        graphData={graphData}
        focusedNodeId={focusedNodeId}
        onFocusNode={focusNode}
        onClearFocus={clearFocus}
      />

      <GraphNodeSheet
        memo={focusedMemo}
        relatedCount={focusedRelatedCount}
        nodeColor={focusedNode?.color}
        onClose={clearFocus}
      />
    </section>
  );
}
