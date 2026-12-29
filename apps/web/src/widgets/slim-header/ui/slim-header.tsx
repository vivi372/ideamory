"use client";

import { ArrowLeft, Menu, Sparkles } from "lucide-react";
import { formatCount } from "@/shared/lib/text-utils";

const ICON_STROKE = 1.25;

export type ActiveSubScreen =
  | null
  | "search"
  | "ai"
  | "trash"
  | "settings"
  | "terms"
  | "privacy";

export interface SlimHeaderProps {
  isMobileView: boolean;
  viewMode: "feed" | "graph";
  subScreen: ActiveSubScreen;
  selectedCategory: string | null;
  displayedCount: number;
  trashedCount: number;
  hasMergeSuggestion: boolean;
  graphThreshold: number;
  onOpenDrawer: () => void;
  onClearCategory: () => void;
  onChangeThreshold: (value: number) => void;
  onBackSubScreen: () => void;
  onEmptyTrash: () => void;
}

/**
 * 48px 슬림 상단 헤더 컴포넌트입니다.
 * 기본 피드/지식망에서는 `[☰]`(모바일)·필터명·건수(및 지식망 연결도 슬라이더)를,
 * 서브스크린 진입 시에는 `[←]` 포커스 헤더를 렌더링합니다.
 */
export function SlimHeader({
  isMobileView,
  viewMode,
  subScreen,
  selectedCategory,
  displayedCount,
  trashedCount,
  hasMergeSuggestion,
  graphThreshold,
  onOpenDrawer,
  onClearCategory,
  onChangeThreshold,
  onBackSubScreen,
  onEmptyTrash,
}: SlimHeaderProps) {
  const subScreenTitle =
    subScreen === "search"
      ? "검색 결과"
      : subScreen === "ai"
        ? "AI 답변"
        : subScreen === "trash"
          ? "휴지통"
          : subScreen === "settings"
            ? "설정"
            : subScreen === "terms"
              ? "서비스 이용약관"
              : "개인정보 처리방침";

  return (
    <>
      <header className="shrink-0 z-20 h-12 bg-[#F7F3EC] px-4 flex items-center justify-between">
        {subScreen !== null ? (
          <div className="flex items-center justify-between w-full gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackSubScreen}
                aria-label="돌아가기"
                className="p-1.5 -ml-1.5 text-[#2E2620]/65 hover:text-[#2E2620] active:scale-95 transition-transform"
              >
                <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />
              </button>
              <div className="flex items-baseline gap-1.5 min-w-0">
                <h1 className="font-editorial text-[16px] leading-none font-semibold tracking-[-0.02em] text-[#2E2620] flex items-center gap-1.5 truncate">
                  {subScreen === "ai" && (
                    <Sparkles
                      className="w-4 h-4 text-[#437273] shrink-0"
                      strokeWidth={ICON_STROKE}
                    />
                  )}
                  {subScreenTitle}
                </h1>
                {subScreen === "trash" && (
                  <span className="text-[11.5px] leading-none font-medium text-[#2E2620]/45 tabular-nums">
                    {formatCount(trashedCount)}
                  </span>
                )}
              </div>
            </div>

            {subScreen === "trash" && trashedCount > 0 && (
              <button
                type="button"
                onClick={onEmptyTrash}
                className="text-[12px] font-medium text-[#B54A3E] px-2.5 py-1 rounded-full bg-[#B54A3E]/10 hover:bg-[#B54A3E]/15 transition-colors"
              >
                휴지통 비우기
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between w-full gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {isMobileView && (
                <button
                  type="button"
                  onClick={onOpenDrawer}
                  aria-label="메뉴 열기"
                  className="relative p-1.5 -ml-1.5 text-[#2E2620]/70 hover:text-[#2E2620]"
                >
                  <Menu className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />
                  {hasMergeSuggestion && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#437273] ring-2 ring-[#F7F3EC]" />
                  )}
                </button>
              )}
              <div className="flex items-baseline gap-1.5 min-w-0">
                <h1 className="font-editorial text-[16px] leading-none font-semibold tracking-[-0.02em] text-[#2E2620] truncate">
                  {selectedCategory || "전체"}
                </h1>
                <span className="text-[11.5px] leading-none font-medium text-[#2E2620]/45 tabular-nums shrink-0">
                  {formatCount(displayedCount)}
                </span>
              </div>
            </div>

            {viewMode === "graph" ? (
              <div
                data-no-swipe="true"
                className="flex items-center gap-2 shrink-0"
              >
                <span className="text-[11.5px] text-[#2E2620]/60">연결도</span>
                <input
                  type="range"
                  min={0.6}
                  max={0.85}
                  step={0.01}
                  value={graphThreshold}
                  onChange={(e) =>
                    onChangeThreshold(parseFloat(e.target.value))
                  }
                  aria-label="연결도 임계치"
                  className="w-20 accent-[#437273] h-1 bg-[#EDE7DC] rounded-lg cursor-pointer"
                />
                <span className="text-[11.5px] font-medium text-[#2E2620] tabular-nums w-8 text-right">
                  {graphThreshold.toFixed(2)}
                </span>
              </div>
            ) : selectedCategory ? (
              <button
                type="button"
                onClick={onClearCategory}
                className="text-[11.5px] font-medium text-[#2E2620]/70 hover:text-[#2E2620] px-2.5 py-1 rounded-full bg-[#EDE7DC]"
              >
                전체 보기
              </button>
            ) : null}
          </div>
        )}
      </header>
      <div className="h-[1px] bg-[#2E2620]/[0.07] shrink-0" />
    </>
  );
}
