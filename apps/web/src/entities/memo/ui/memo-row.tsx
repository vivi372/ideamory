"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ExternalLink, Link2, MoreHorizontal } from "lucide-react";
import type { MemoResponseDto } from "@ideamory/api-spec";
import { isInternalGuideUrl } from "../lib/memo-card.helper";
import { splitHighlightSegments } from "@/shared/lib/text-utils";

const ICON_STROKE = 1.25;

export interface MemoRowProps {
  /** 스크롤 점프 포커스를 위한 DOM 참조 콜백 */
  rowRef?: (el: HTMLElement | null) => void;
  /** 모바일 뷰포트 여부 */
  isMobileView: boolean;
  /** 서버 또는 낙관적 UI에서 전달된 메모 DTO */
  memo: MemoResponseDto;
  /** 새로 생성된 메모 진입 애니메이션 여부 */
  isNew?: boolean;
  /** 검색 결과 하이라이트 키워드 */
  highlightQuery?: string;
  /** Tier 2 의미 검색 결과일 때 표시할 유사도 (0~1) */
  similarityBadge?: number;
  /** 연관 메모 각주 펼침 여부 */
  isExpanded: boolean;
  /** `[연결 N]` 토글 핸들러 */
  onToggleRelated: () => void;
  /** 펼쳐진 인라인 연관 메모 각주 슬롯 (FSD 단방향 의존성 준수) */
  relatedFootnoteSlot?: ReactNode;
  /** 현재 하단 옴니바에서 수정 중인 메모 여부 */
  isEditingTarget: boolean;
  /** 연관 메모 점프 포커스 하이라이트 여부 */
  isFocusedJumpTarget?: boolean;
  /** 더블탭/더블클릭 옴니바 수정 진입 핸들러 */
  onDoubleTapEdit: () => void;
  /** 롱프레스/우클릭/더보기 액션 시트 오픈 핸들러 */
  onLongPress: () => void;
  /** 링크 미리보기 카드 클릭 핸들러 (`/guide` 등 내부 라우트 이동 지원) */
  onOpenLink?: (url: string) => void;
}

/**
 * `@ideamory/api-spec`의 `MemoResponseDto`를 렌더링하는 V32 메모 행 컴포넌트입니다.
 * 3-Way AI 상태(`PENDING` / `COMPLETED` / `FAILED`) 배지, OGP 링크 미리보기 카드,
 * 인라인 `[연결 N]` 각주 슬롯, 더블탭 수정 및 롱프레스 액션 시트를 지원합니다.
 */
export function MemoRow({
  rowRef,
  isMobileView,
  memo,
  isNew = false,
  highlightQuery,
  similarityBadge,
  isExpanded,
  onToggleRelated,
  relatedFootnoteSlot,
  isEditingTarget,
  isFocusedJumpTarget,
  onDoubleTapEdit,
  onLongPress,
  onOpenLink,
}: MemoRowProps) {
  const [hasEntered, setHasEntered] = useState<boolean>(() => !isNew);
  const pressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef<boolean>(false);
  const lastTapRef = useRef<number>(0);

  const clearTimer = () => {
    if (pressTimerRef.current) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isNew) {
      setHasEntered(true);
      return;
    }
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setHasEntered(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isNew]);

  useEffect(() => clearTimer, []);

  const segments = splitHighlightSegments(memo.content, highlightQuery);
  const relatedCount = memo.relatedCount ?? 0;

  return (
    <div
      className={`-mx-2.5 grid transition-[grid-template-rows,opacity,transform] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        hasEntered
          ? "grid-rows-[1fr] opacity-100 translate-y-0"
          : "grid-rows-[0fr] opacity-0 -translate-y-2"
      }`}
    >
      <div className="overflow-hidden">
        <article
          ref={rowRef}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button, a")) return;
            longPressedRef.current = false;
            clearTimer();
            pressTimerRef.current = window.setTimeout(() => {
              longPressedRef.current = true;
              onLongPress();
            }, 440);
          }}
          onPointerUp={(e) => {
            clearTimer();
            if (longPressedRef.current) return;
            if ((e.target as HTMLElement).closest("button, a")) return;
            if (e.pointerType === "touch") {
              const now = Date.now();
              if (now - lastTapRef.current < 320) {
                lastTapRef.current = 0;
                onDoubleTapEdit();
              } else {
                lastTapRef.current = now;
              }
            }
          }}
          onPointerCancel={clearTimer}
          onPointerMove={clearTimer}
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest("button, a")) return;
            onDoubleTapEdit();
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            clearTimer();
            onLongPress();
          }}
          style={{ touchAction: "manipulation" }}
          className={`group py-3.5 px-2.5 rounded-xl border-b transition-[background-color,border-color,box-shadow] duration-[420ms] ease-out ${
            isEditingTarget
              ? "bg-[#EDE7DC] border-transparent shadow-[inset_3px_0_0_#437273]"
              : isFocusedJumpTarget
                ? "bg-[#E6EFEF]/80 border-transparent"
                : "bg-transparent border-[#2E2620]/[0.07]"
          }`}
        >
          <p className="text-[14.5px] leading-[22px] tracking-[-0.01em] text-[#2E2620] whitespace-pre-wrap break-words">
            {segments.map((seg, idx) =>
              seg.matched ? (
                <mark
                  key={idx}
                  className="bg-[#96BCBC]/35 text-[#2E2620] rounded px-0.5"
                >
                  {seg.text}
                </mark>
              ) : (
                <Fragment key={idx}>{seg.text}</Fragment>
              ),
            )}
          </p>

          {/* Borderless Tonal Link Preview Card */}
          {memo.ogp && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (memo.ogp?.targetUrl) {
                  const target = isInternalGuideUrl(memo.ogp.targetUrl)
                    ? "/guide"
                    : memo.ogp.targetUrl;
                  onOpenLink?.(target);
                }
              }}
              className="mt-2.5 w-full text-left bg-[#EDE7DC] hover:bg-[#E4DCCE]/80 rounded-xl px-3.5 py-2.5 transition-colors block"
            >
              <div className="text-[13px] font-semibold text-[#2E2620] leading-[18px] truncate">
                {memo.ogp.title || memo.ogp.targetUrl}
              </div>
              {memo.ogp.description && (
                <p className="mt-1 text-[12px] leading-[17px] text-[#2E2620]/65 line-clamp-2">
                  {memo.ogp.description}
                </p>
              )}
              <div className="mt-1.5 text-[11px] text-[#2E2620]/45 flex items-center gap-1 truncate">
                <ExternalLink
                  className="w-3 h-3 shrink-0"
                  strokeWidth={ICON_STROKE}
                />
                <span className="truncate">
                  {memo.ogp.targetUrl.replace(/^https?:\/\//, "").split("/")[0]}
                </span>
              </div>
            </button>
          )}

          {/* Single-Line Meta Row (PENDING / COMPLETED / FAILED) */}
          <div className="mt-2 flex items-center justify-between gap-2 min-h-[20px]">
            <div className="flex items-center gap-2 flex-wrap">
              {memo.aiStatus === "PENDING" ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#EDE7DC] text-[11px] font-medium text-[#2E2620]/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#437273] animate-pulse" />
                  분류 중
                </span>
              ) : memo.aiStatus === "FAILED" ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EDE7DC]/75 text-[11px] font-medium text-[#2E2620]/50">
                  미분류
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EDE7DC] text-[11px] font-medium text-[#2E2620]/80">
                  {memo.categoryName || "미분류"}
                </span>
              )}

              {typeof similarityBadge === "number" && (
                <span className="text-[11px] font-medium text-[#437273] tabular-nums">
                  관련도 {Math.round(similarityBadge * 100)}%
                </span>
              )}

              {relatedCount > 0 && (
                <>
                  <span className="text-[#2E2620]/25 text-[11px]">·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleRelated();
                    }}
                    className={`inline-flex items-center gap-1 text-[11.5px] font-medium tabular-nums transition-colors ${
                      isExpanded
                        ? "text-[#437273]"
                        : "text-[#2E2620]/50 hover:text-[#2E2620]"
                    }`}
                  >
                    <Link2 className="w-3 h-3" strokeWidth={ICON_STROKE} />
                    <span>연결 {relatedCount}</span>
                  </button>
                </>
              )}
            </div>

            {!isMobileView && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLongPress();
                }}
                aria-label="메모 관리"
                className="p-1 -mr-1 rounded text-[#2E2620]/40 opacity-0 group-hover:opacity-100 hover:text-[#2E2620] hover:bg-[#EDE7DC] transition-all"
              >
                <MoreHorizontal className="w-4 h-4" strokeWidth={ICON_STROKE} />
              </button>
            )}
          </div>

          {/* Smooth CSS grid-template-rows Related Memos Expand */}
          {relatedCount > 0 && (
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-[340ms] ease-out ${
                isExpanded
                  ? "grid-rows-[1fr] opacity-100 mt-2.5"
                  : "grid-rows-[0fr] opacity-0 mt-0"
              }`}
            >
              <div className="overflow-hidden">{relatedFootnoteSlot}</div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
