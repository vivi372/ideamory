"use client";

import { useCallback, useRef, useState } from "react";

const PULL_TRIGGER_THRESHOLD_PX = 56;
const PULL_MAX_DISTANCE_PX = 84;
const PULL_DAMPING = 0.45;
const MIN_REFRESH_FEEDBACK_MS = 350;

export interface UsePullToRefreshOptions {
  enabled: boolean;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  onRefresh?: () => Promise<void> | void;
}

/**
 * 피드 최상단(`scrollTop <= 1`)에서 아래로 당길 때 새로고침을 트리거하는 훅입니다.
 * 좌우 드로어 스와이프와 충돌하지 않도록 수직 이동량이 가로 이동량의 1.2배를 초과할 때만 활성화합니다.
 */
export function usePullToRefresh({
  enabled,
  scrollContainerRef,
  onRefresh,
}: UsePullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isRefreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || !onRefreshRef.current || isRefreshingRef.current) {
        return;
      }
      if (e.button !== 0 && e.pointerType === "mouse") {
        return;
      }
      const container = scrollContainerRef.current;
      if (!container || container.scrollTop > 1) {
        return;
      }

      const startX = e.clientX;
      const startY = e.clientY;
      const activePointerId = e.pointerId;
      let intent: "undecided" | "pull" | "canceled" = "undecided";
      let currentPull = 0;

      const cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onEnd);
        window.removeEventListener("pointercancel", onEnd);
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== activePointerId) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;

        if (intent === "undecided") {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          const isVerticalDown = dy > 0 && dy > Math.abs(dx) * 1.2;
          if (!isVerticalDown || (scrollContainerRef.current?.scrollTop ?? 0) > 1) {
            intent = "canceled";
            cleanup();
            return;
          }
          intent = "pull";
        }

        if (intent !== "pull") return;
        if (dy <= 0) {
          currentPull = 0;
          setPullDistance(0);
          return;
        }
        currentPull = Math.min(PULL_MAX_DISTANCE_PX, dy * PULL_DAMPING);
        setPullDistance(currentPull);
      };

      const onEnd = (ev: PointerEvent) => {
        if (ev.pointerId !== activePointerId) return;
        cleanup();
        if (intent !== "pull") {
          return;
        }
        if (currentPull >= PULL_TRIGGER_THRESHOLD_PX && onRefreshRef.current) {
          isRefreshingRef.current = true;
          setIsRefreshing(true);
          setPullDistance(PULL_TRIGGER_THRESHOLD_PX);
          const startedAt = Date.now();
          void Promise.resolve(onRefreshRef.current()).finally(() => {
            const elapsed = Date.now() - startedAt;
            const remaining = Math.max(0, MIN_REFRESH_FEEDBACK_MS - elapsed);
            window.setTimeout(() => {
              isRefreshingRef.current = false;
              setIsRefreshing(false);
              setPullDistance(0);
            }, remaining);
          });
        } else {
          setPullDistance(0);
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
    },
    [enabled, scrollContainerRef]
  );

  return {
    pullDistance,
    isRefreshing,
    isReadyToRefresh: pullDistance >= PULL_TRIGGER_THRESHOLD_PX,
    handlePointerDown,
  };
}
