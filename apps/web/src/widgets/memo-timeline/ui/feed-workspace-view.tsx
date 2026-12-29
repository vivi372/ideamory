"use client";

import { Sparkles } from "lucide-react";
import { MemoRow, type MemoItem } from "@/entities/memo";
import type { MockAiBriefing, MockSearchResult } from "@/features/memo-search";
import { formatCount } from "@/shared/lib/text-utils";

const ICON_STROKE = 1.25;

export interface FeedWorkspaceViewProps {
  isMobileView: boolean;
  subScreen: null | "search" | "ai";
  isSkeletonLoading: boolean;
  aiLoading: boolean;
  aiBriefing: MockAiBriefing | null;
  executedSearchQuery: string;
  searchResults: MockSearchResult | null;
  displayedMemos: MemoItem[];
  activeMemos: MemoItem[];
  expandedRelatedIds: Record<string, boolean>;
  editingMemoId: string | null;
  focusedFeedMemoId: string | null;
  memoRowRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  getRelatedMemos: (memoId: string) => MemoItem[];
  onToggleRelated: (memoId: string) => void;
  onDoubleTapEdit: (memo: MemoItem) => void;
  onLongPress: (memoId: string) => void;
  onJumpToMemo: (memo: MemoItem) => void;
  onOpenLink: (url: string) => void;
}

/**
 * 메인 피드 타임라인, Tier 1 비차단 스켈레톤 로딩,
 * 명시적 하이브리드 검색 결과(Tier 1 + Tier 2), AI 단일 브리핑 교체 화면을 렌더링합니다.
 */
export function FeedWorkspaceView({
  isMobileView,
  subScreen,
  isSkeletonLoading,
  aiLoading,
  aiBriefing,
  executedSearchQuery,
  searchResults,
  displayedMemos,
  activeMemos,
  expandedRelatedIds,
  editingMemoId,
  focusedFeedMemoId,
  memoRowRefs,
  getRelatedMemos,
  onToggleRelated,
  onDoubleTapEdit,
  onLongPress,
  onJumpToMemo,
  onOpenLink,
}: FeedWorkspaceViewProps) {
  return (
    <main className="flex-1 overflow-y-auto w-full">
      <div className="w-full max-w-2xl mx-auto px-4 pb-36">
        {/* TIER 1: Non-Blocking Tonal Skeleton Loading */}
        {isSkeletonLoading && subScreen === null ? (
          <div className="pt-2 divide-y divide-[#2E2620]/[0.06]">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="py-4 space-y-2.5 animate-pulse">
                <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[88%]" />
                <div className="h-3.5 bg-[#EDE7DC] rounded-md w-[64%]" />
                <div className="flex items-center gap-2 pt-1">
                  <div className="h-4 w-12 bg-[#EDE7DC] rounded" />
                  <div className="h-3 w-10 bg-[#EDE7DC]/70 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : subScreen === "ai" ? (
          /* AI ANSWER VIEW (Single-Briefing Replace) */
          <div className="pt-4 space-y-5">
            {aiLoading ? (
              <section className="bg-[#E6EFEF]/65 rounded-2xl p-4 overflow-hidden relative">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#96BCBC]/30 overflow-hidden">
                  <div className="w-1/3 h-full bg-[#437273] animate-ai-hairline" />
                </div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#437273] mb-3">
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                  <span>관련 메모 살피는 중...</span>
                </div>
                <div className="space-y-2.5 animate-pulse">
                  <div className="h-4 bg-[#96BCBC]/25 rounded w-4/5" />
                  <div className="h-3 bg-[#96BCBC]/20 rounded w-full" />
                  <div className="h-3 bg-[#96BCBC]/20 rounded w-3/4" />
                </div>
              </section>
            ) : aiBriefing ? (
              <>
                <section className="bg-[#E6EFEF]/65 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11.5px] font-semibold text-[#437273] flex items-center gap-1.5">
                      <Sparkles
                        className="w-3.5 h-3.5"
                        strokeWidth={ICON_STROKE}
                      />
                      AI 요약
                    </span>
                    <span className="text-[11px] text-[#2E2620]/50 truncate max-w-[60%]">
                      {aiBriefing.query}
                    </span>
                  </div>
                  <p className="font-editorial text-[15px] leading-[23px] font-semibold tracking-[-0.015em] text-[#2E2620] mb-3.5">
                    {aiBriefing.lead}
                  </p>
                  <ul className="space-y-2.5">
                    {aiBriefing.bullets.map((b, i) => (
                      <li
                        key={i}
                        className="text-[13px] leading-[20px] text-[#2E2620]/75 pl-3 relative before:content-[''] before:absolute before:left-0 before:top-[8px] before:w-1 before:h-1 before:rounded-full before:bg-[#437273]"
                      >
                        <strong className="font-semibold text-[#2E2620]">
                          {b.title}:
                        </strong>{" "}
                        {b.body}
                      </li>
                    ))}
                    {aiBriefing.followUp && (
                      <li className="text-[12.5px] leading-[19px] text-[#437273] bg-[#FDFBF7]/70 rounded-xl px-3 py-2 mt-3">
                        {aiBriefing.followUp}
                      </li>
                    )}
                  </ul>
                </section>

                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                    <span className="text-[11.5px] font-medium text-[#2E2620]/60">
                      참고한 메모
                    </span>
                    <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                      {formatCount(aiBriefing.sourceMemoIds.length)}
                    </span>
                  </div>
                  {aiBriefing.sourceMemoIds
                    .map((id) => activeMemos.find((m) => m.id === id))
                    .filter((m): m is MemoItem => Boolean(m))
                    .map((memo) => (
                      <MemoRow
                        key={memo.id}
                        isMobileView={isMobileView}
                        memo={memo}
                        relatedMemos={getRelatedMemos(memo.id)}
                        isExpanded={Boolean(expandedRelatedIds[memo.id])}
                        onToggleRelated={() => onToggleRelated(memo.id)}
                        isEditingTarget={editingMemoId === memo.id}
                        onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                        onLongPress={() => onLongPress(memo.id)}
                        onSelectRelated={onJumpToMemo}
                        onOpenLink={onOpenLink}
                      />
                    ))}
                </div>
              </>
            ) : null}
          </div>
        ) : subScreen === "search" ? (
          /* SEARCH RESULTS VIEW (Tier 1 Keyword + Tier 2 Related >= 0.65) */
          <div className="pt-3 space-y-6">
            {!searchResults ||
            (searchResults.exact.length === 0 &&
              searchResults.related.length === 0) ? (
              <div className="py-16 text-center text-[13.5px] text-[#2E2620]/55">
                “{executedSearchQuery}”와 일치하는 메모가 없습니다.
              </div>
            ) : (
              <>
                {searchResults.exact.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                      <span className="text-[11.5px] font-medium text-[#2E2620]/60">
                        키워드 일치
                      </span>
                      <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                        {formatCount(searchResults.exact.length)}
                      </span>
                    </div>
                    {searchResults.exact.map((memo) => (
                      <MemoRow
                        key={memo.id}
                        isMobileView={isMobileView}
                        memo={memo}
                        highlightQuery={executedSearchQuery}
                        relatedMemos={getRelatedMemos(memo.id)}
                        isExpanded={Boolean(expandedRelatedIds[memo.id])}
                        onToggleRelated={() => onToggleRelated(memo.id)}
                        isEditingTarget={editingMemoId === memo.id}
                        onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                        onLongPress={() => onLongPress(memo.id)}
                        onSelectRelated={onJumpToMemo}
                        onOpenLink={onOpenLink}
                      />
                    ))}
                  </section>
                )}

                {searchResults.related.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/[0.07]">
                      <span className="text-[11.5px] font-medium text-[#437273]">
                        관련된 메모
                      </span>
                      <span className="text-[11.5px] text-[#2E2620]/45 tabular-nums">
                        {formatCount(searchResults.related.length)}
                      </span>
                    </div>
                    {searchResults.related.map(({ memo, score }) => (
                      <MemoRow
                        key={memo.id}
                        isMobileView={isMobileView}
                        memo={memo}
                        similarityBadge={score}
                        relatedMemos={getRelatedMemos(memo.id)}
                        isExpanded={Boolean(expandedRelatedIds[memo.id])}
                        onToggleRelated={() => onToggleRelated(memo.id)}
                        isEditingTarget={editingMemoId === memo.id}
                        onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                        onLongPress={() => onLongPress(memo.id)}
                        onSelectRelated={onJumpToMemo}
                        onOpenLink={onOpenLink}
                      />
                    ))}
                  </section>
                )}
              </>
            )}
          </div>
        ) : (
          /* MAIN FEED STREAM */
          <div>
            {displayedMemos.length === 0 ? (
              <div className="py-16 text-center text-[13.5px] text-[#2E2620]/45">
                표시할 메모가 없습니다. 하단 입력창에 생각을 적어보세요.
              </div>
            ) : (
              displayedMemos.map((memo) => (
                <MemoRow
                  key={memo.id}
                  rowRef={(el) => {
                    memoRowRefs.current[memo.id] = el;
                  }}
                  isMobileView={isMobileView}
                  memo={memo}
                  relatedMemos={getRelatedMemos(memo.id)}
                  isExpanded={Boolean(expandedRelatedIds[memo.id])}
                  onToggleRelated={() => onToggleRelated(memo.id)}
                  isEditingTarget={editingMemoId === memo.id}
                  isFocusedJumpTarget={focusedFeedMemoId === memo.id}
                  onDoubleTapEdit={() => onDoubleTapEdit(memo)}
                  onLongPress={() => onLongPress(memo.id)}
                  onSelectRelated={onJumpToMemo}
                  onOpenLink={onOpenLink}
                />
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
