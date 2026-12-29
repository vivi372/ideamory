"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  List,
  Network,
  Search,
  Settings,
  Trash2,
  User,
  UserCheck,
  X,
} from "lucide-react";
import type {
  CategoryResponseDto,
  MergeSuggestionResponseDto,
} from "@ideamory/api-spec";
import type { SocialProvider } from "@/features/auth-drawer";
import { MergeSuggestionRow } from "@/features/category-merge";
import { formatCount } from "@/shared/lib/text-utils";
import { IdeamoryWordmark } from "@/shared/ui";
import type { ActiveSubScreen } from "@/widgets/slim-header";

const ICON_STROKE = 1.25;

export interface FlyingChipState {
  sourceId: string;
  targetId: string;
  label: string;
  count: number;
  targetLabel: string;
  targetCount: number;
  targetSelected: boolean;
  fromX: number;
  fromY: number;
  fromW: number;
  fromH: number;
  toX: number;
  toY: number;
  toW: number;
  toH: number;
  active: boolean;
}

export interface NavigationDrawerContentProps {
  isMobile: boolean;
  onClose: () => void;
  viewMode: "feed" | "graph";
  subScreen: ActiveSubScreen;
  categories: CategoryResponseDto[];
  totalActiveCount: number;
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  mergeSuggestions: MergeSuggestionResponseDto[];
  isMerging: boolean;
  flyingChip: FlyingChipState | null;
  poppedCategoryId: string | null;
  rollingCategoryId: string | null;
  onRunMerge: (
    suggestion: MergeSuggestionResponseDto,
    sourceEl: HTMLElement | null,
    targetEl: HTMLElement | null,
    containerEl: HTMLElement | null,
  ) => void;
  onDismissMerge: (suggestionId: string) => void;
  onOpenGraph: () => void;
  onOpenFeed: () => void;
  onOpenAuthSheet: () => void;
  onOpenTrash: () => void;
  onOpenSettings: () => void;
  trashCount: number;
  isGuest: boolean;
  authProvider: SocialProvider | null;
}

/**
 * 모바일 100% 풀스크린 스와이프 드로어 및 데스크톱 276px 고정 레일 내부 콘텐츠입니다.
 * 실제 API(`CategoryResponseDto[]`, `MergeSuggestionResponseDto[]`)를 기반으로
 * 카테고리 칩 클라우드(FLIP + Gooey 액체 병합), 병합 제안 카드(되돌리기 UI 제거),
 * 하단 4요소 고정 유틸리티 바(`지식망/캐시`, `계정 상태`, `휴지통`, `설정`)를 렌더링합니다.
 */
export function NavigationDrawerContent({
  isMobile,
  onClose,
  viewMode,
  subScreen,
  categories,
  totalActiveCount,
  selectedCategoryId,
  onSelectCategory,
  mergeSuggestions,
  isMerging,
  flyingChip,
  poppedCategoryId,
  rollingCategoryId,
  onRunMerge,
  onDismissMerge,
  onOpenGraph,
  onOpenFeed,
  onOpenAuthSheet,
  onOpenTrash,
  onOpenSettings,
  trashCount,
  isGuest,
  authProvider,
}: NavigationDrawerContentProps) {
  const [filterText, setFilterText] = useState("");

  const chipContainerRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevChipOffsetsRef = useRef<
    Record<string, { left: number; top: number }>
  >({});

  const activeCategories = categories.filter((c) => (c.memoCount ?? 0) > 0);
  const filtered = activeCategories.filter((c) =>
    c.name.toLowerCase().includes(filterText.trim().toLowerCase()),
  );

  const chipOrderKey = filtered.map((c) => c.id).join("|");
  useLayoutEffect(() => {
    const prevOffsets = prevChipOffsetsRef.current;
    const nextOffsets: Record<string, { left: number; top: number }> = {};
    const movedEls: HTMLElement[] = [];

    filtered.forEach((cat) => {
      const el = chipRefs.current[cat.id];
      if (!el) return;
      const nextPos = { left: el.offsetLeft, top: el.offsetTop };
      nextOffsets[cat.id] = nextPos;

      const prev = prevOffsets[cat.id];
      if (prev && el.offsetWidth > 0) {
        const dx = prev.left - nextPos.left;
        const dy = prev.top - nextPos.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.style.transition = "none";
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          movedEls.push(el);
        }
      }
    });

    if (movedEls.length > 0) {
      void chipContainerRef.current?.offsetHeight;
      movedEls.forEach((el) => {
        el.style.transition = "transform 560ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translate3d(0, 0, 0)";
      });

      const timer = window.setTimeout(() => {
        movedEls.forEach((el) => {
          el.style.transition = "";
          el.style.transform = "";
        });
      }, 600);

      prevChipOffsetsRef.current = nextOffsets;
      return () => window.clearTimeout(timer);
    }

    prevChipOffsetsRef.current = nextOffsets;
    // chipOrderKey가 바뀔 때만(병합/추가/삭제 시) FLIP 실행 — 드로어 슬라이드/카테고리 선택 리렌더 시 재실행 방지
  }, [chipOrderKey]);

  const authLabel = isGuest
    ? "게스트"
    : authProvider === "kakao"
      ? "카카오"
      : authProvider === "google"
        ? "Google"
        : authProvider === "github"
          ? "GitHub"
          : "연동됨";

  const activeSuggestion = mergeSuggestions[0] ?? null;

  return (
    <div className="flex flex-col h-full w-full">
      {/* Top Brand & Filter */}
      <div className="px-4 pt-3.5 pb-3 space-y-2.5 border-b border-[#2E2620]/[0.07]">
        <div className="flex items-center justify-between h-7">
          <IdeamoryWordmark className="h-[22px] w-auto" />
          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              aria-label="드로어 닫기"
              className="p-1.5 -mr-1.5 text-[#2E2620]/60 hover:text-[#2E2620]"
            >
              <X className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />
            </button>
          )}
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#2E2620]/40 absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={ICON_STROKE}
          />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="카테고리 찾기..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#EDE7DC] text-[12.5px] text-[#2E2620] placeholder:text-[#2E2620]/40 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Chip Cloud & Automatic Merge Suggestion */}
      <div className="flex-1 overflow-y-auto touch-pan-y overscroll-y-contain px-4 py-4 space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#2E2620]/50">
            <div className="flex items-center gap-2">
              <span>카테고리</span>
              <span className="tabular-nums text-[#2E2620]/40">
                {formatCount(activeCategories.length)} · 전체{" "}
                {formatCount(totalActiveCount)}
              </span>
            </div>
            {mergeSuggestions.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E6EFEF] text-[#437273] text-[10.5px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#437273]" />
                병합 제안 {mergeSuggestions.length}
              </span>
            )}
          </div>

          <div className="relative" ref={chipContainerRef}>
            <div className="flex flex-wrap gap-2">
              {filtered.map((cat) => {
                const count = cat.memoCount ?? 0;
                const isSelected =
                  selectedCategoryId === cat.id && subScreen === null;
                const isHiddenForFusion = Boolean(
                  flyingChip &&
                    (cat.id === flyingChip.sourceId ||
                      cat.id === flyingChip.targetId),
                );
                const isPopped = poppedCategoryId === cat.id;
                const isRolling = rollingCategoryId === cat.id;

                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      chipRefs.current[cat.id] = el;
                    }}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? null : cat.id)
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] active:scale-95 transition-[background-color,color,transform] duration-300 ease-out ${
                      isSelected
                        ? "bg-[#2E2620] text-[#F7F3EC] font-medium"
                        : "bg-[#EDE7DC] text-[#2E2620] hover:bg-[#E4DCCE]"
                    } ${isHiddenForFusion ? "opacity-0 pointer-events-none" : "opacity-100"} ${
                      isPopped ? "animate-jelly-settle" : ""
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      key={`${cat.id}-${count}`}
                      className={`text-[11px] tabular-nums inline-block transition-colors duration-300 ${
                        isSelected ? "text-[#F7F3EC]/70" : "text-[#2E2620]/45"
                      } ${isRolling ? "animate-count-roll" : ""}`}
                    >
                      {formatCount(count)}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSelected
                          ? "w-3.5 ml-0.5 opacity-100 scale-100"
                          : "w-0 ml-0 opacity-0 scale-50"
                      }`}
                    >
                      <X
                        className="w-3 h-3 shrink-0 text-[#F7F3EC]/80"
                        strokeWidth={1.6}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 2-Layer Liquid Droplet (Gooey / Metaball) Fusion Overlay */}
            {flyingChip && (
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: "-24px",
                    filter: "url(#ideamory-gooey)",
                    pointerEvents: "none",
                    zIndex: 28,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: `${flyingChip.toX + 24}px`,
                      top: `${flyingChip.toY + 24}px`,
                      width: `${flyingChip.toW}px`,
                      height: `${flyingChip.toH}px`,
                      backgroundColor: flyingChip.targetSelected
                        ? "#2E2620"
                        : "#EDE7DC",
                      borderRadius: "10px",
                      transform: flyingChip.active
                        ? "scale(1.07, 1.03)"
                        : "scale(1, 1)",
                      transition:
                        "transform 900ms cubic-bezier(0.62, 0.04, 0.34, 1)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: `${flyingChip.fromX + 24}px`,
                      top: `${flyingChip.fromY + 24}px`,
                      width: `${flyingChip.fromW}px`,
                      height: `${flyingChip.fromH}px`,
                      backgroundColor: flyingChip.targetSelected
                        ? "#2E2620"
                        : "#EDE7DC",
                      borderRadius: "10px",
                      transform: flyingChip.active
                        ? `translate(${
                            flyingChip.toX +
                            flyingChip.toW / 2 -
                            (flyingChip.fromX + flyingChip.fromW / 2)
                          }px, ${
                            flyingChip.toY +
                            flyingChip.toH / 2 -
                            (flyingChip.fromY + flyingChip.fromH / 2)
                          }px) scale(0.72)`
                        : "translate(0px, 0px) scale(1)",
                      transition:
                        "transform 900ms cubic-bezier(0.62, 0.04, 0.34, 1)",
                    }}
                  />
                </div>

                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    zIndex: 30,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: `${flyingChip.toX}px`,
                      top: `${flyingChip.toY}px`,
                      width: `${flyingChip.toW}px`,
                      height: `${flyingChip.toH}px`,
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 text-[12.5px] ${
                      flyingChip.targetSelected
                        ? "text-[#F7F3EC] font-medium"
                        : "text-[#2E2620]"
                    }`}
                  >
                    <span>{flyingChip.targetLabel}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        flyingChip.targetSelected
                          ? "text-[#F7F3EC]/70"
                          : "text-[#2E2620]/45"
                      }`}
                    >
                      {formatCount(flyingChip.targetCount)}
                    </span>
                  </div>

                  <div
                    style={{
                      position: "absolute",
                      left: `${flyingChip.fromX}px`,
                      top: `${flyingChip.fromY}px`,
                      width: `${flyingChip.fromW}px`,
                      height: `${flyingChip.fromH}px`,
                      transform: flyingChip.active
                        ? `translate(${
                            flyingChip.toX +
                            flyingChip.toW / 2 -
                            (flyingChip.fromX + flyingChip.fromW / 2)
                          }px, ${
                            flyingChip.toY +
                            flyingChip.toH / 2 -
                            (flyingChip.fromY + flyingChip.fromH / 2)
                          }px) scale(0.84)`
                        : "translate(0px, 0px) scale(1)",
                      opacity: flyingChip.active ? 0 : 1,
                      transition:
                        "transform 900ms cubic-bezier(0.62, 0.04, 0.34, 1), opacity 480ms ease-out",
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-[12.5px] text-[#2E2620]"
                  >
                    <span>{flyingChip.label}</span>
                    <span className="text-[11px] tabular-nums text-[#2E2620]/45">
                      {formatCount(flyingChip.count)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Automatic Merge Suggestion Row (병합 되돌리기 UI 없음) */}
        {activeSuggestion && (
          <MergeSuggestionRow
            sourceName={activeSuggestion.sourceCategoryName}
            targetName={activeSuggestion.targetCategoryName}
            isMerging={isMerging}
            onMerge={() =>
              onRunMerge(
                activeSuggestion,
                chipRefs.current[activeSuggestion.sourceCategoryId],
                chipRefs.current[activeSuggestion.targetCategoryId],
                chipContainerRef.current,
              )
            }
            onDismiss={() => onDismissMerge(activeSuggestion.id)}
          />
        )}
      </div>

      {/* Bottom 1-Line Fixed Utility Bar (54px, 4 Elements) */}
      <div className="shrink-0 h-[54px] border-t border-[#2E2620]/[0.07] px-3 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={
            viewMode === "graph" && subScreen === null
              ? onOpenFeed
              : onOpenGraph
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors shrink-0 ${
            viewMode === "graph" && subScreen === null
              ? "bg-[#2E2620] text-[#F7F3EC]"
              : "bg-[#EDE7DC] text-[#2E2620] hover:bg-[#E4DCCE]"
          }`}
        >
          {viewMode === "graph" && subScreen === null ? (
            <>
              <List className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              <span>캐시</span>
            </>
          ) : (
            <>
              <Network className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              <span>지식망</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenAuthSheet}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11.5px] font-medium text-[#2E2620]/70 hover:bg-[#EDE7DC] hover:text-[#2E2620] transition-colors min-w-0"
        >
          {isGuest ? (
            <User
              className="w-3.5 h-3.5 text-[#2E2620]/55 shrink-0"
              strokeWidth={ICON_STROKE}
            />
          ) : (
            <UserCheck
              className="w-3.5 h-3.5 text-[#437273] shrink-0"
              strokeWidth={ICON_STROKE}
            />
          )}
          <span className="truncate">{authLabel}</span>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTrash}
            aria-label="휴지통"
            title="휴지통"
            className={`relative p-2 rounded-lg transition-colors ${
              subScreen === "trash"
                ? "bg-[#2E2620] text-[#F7F3EC]"
                : "text-[#2E2620]/65 hover:bg-[#EDE7DC] hover:text-[#2E2620]"
            }`}
          >
            <Trash2 className="w-4 h-4" strokeWidth={ICON_STROKE} />
            {trashCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#B54A3E]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="설정"
            title="설정"
            className={`p-2 rounded-lg transition-colors ${
              subScreen === "settings"
                ? "bg-[#2E2620] text-[#F7F3EC]"
                : "text-[#2E2620]/65 hover:bg-[#EDE7DC] hover:text-[#2E2620]"
            }`}
          >
            <Settings className="w-4 h-4" strokeWidth={ICON_STROKE} />
          </button>
        </div>
      </div>
    </div>
  );
}
