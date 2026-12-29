"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseMockDrawerSwipeOptions {
  enabled: boolean;
  blocked: boolean;
  isGraphMode: boolean;
  appFrameRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * 모바일 100% 풀스크린 드로어 스와이프 제스처(0 ~ 1 진행률)를 제어하는 훅입니다.
 * 지식망 모드에서는 좌측 28px 엣지 스와이프만 허용하여 캔버스 패닝과 충돌하지 않도록 방어합니다.
 */
export function useMockDrawerSwipe({
  enabled,
  blocked,
  isGraphMode,
  appFrameRef,
}: UseMockDrawerSwipeOptions) {
  const [drawerProgress, setDrawerProgress] = useState(0);
  const [isDrawerDragging, setIsDrawerDragging] = useState(false);
  const drawerProgressRef = useRef(0);
  const cleanupRef = useRef<(() => void) | null>(null);

  const updateDrawerProgress = useCallback((next: number) => {
    drawerProgressRef.current = next;
    setDrawerProgress(next);
  }, []);

  const openDrawer = useCallback(
    () => updateDrawerProgress(1),
    [updateDrawerProgress],
  );
  const closeDrawer = useCallback(
    () => updateDrawerProgress(0),
    [updateDrawerProgress],
  );

  useEffect(() => {
    return () => {
      if (cleanupRef.current) cleanupRef.current();
    };
  }, []);

  const handleWorkspacePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (blocked) return;

      const frameRect = appFrameRef.current?.getBoundingClientRect();
      const frameWidth = frameRect?.width || 390;
      const localX = frameRect ? e.clientX - frameRect.left : e.clientX;
      const isLeftEdge = localX <= 44;

      if (isGraphMode && drawerProgressRef.current === 0 && !isLeftEdge) {
        return;
      }

      if (
        !isLeftEdge &&
        (e.target as HTMLElement).closest(
          'button, input, textarea, [data-no-swipe="true"]',
        )
      ) {
        return;
      }

      if (cleanupRef.current) {
        cleanupRef.current();
      }

      const startX = e.clientX;
      const startY = e.clientY;
      const startProgress = drawerProgressRef.current;
      let intent: "none" | "horizontal" | "vertical" = "none";
      let lastX = e.clientX;
      let lastTime = performance.now();
      let velocity = 0;

      const cleanup = () => {
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerEnd);
        window.removeEventListener("pointercancel", onWindowPointerEnd);
        window.removeEventListener("blur", onWindowPointerEnd);
        cleanupRef.current = null;
      };

      const onWindowPointerMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;

        if (intent === "none") {
          if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
          const isOpening = startProgress === 0 && dx > 0;
          const isClosing = startProgress > 0 && dx < 0;
          const ratio = isOpening ? 0.85 : 0.95;
          if (Math.abs(dx) > Math.abs(dy) * ratio) {
            if (isOpening || isClosing) {
              intent = "horizontal";
              setIsDrawerDragging(true);
            } else {
              intent = "vertical";
              cleanup();
              return;
            }
          } else {
            intent = "vertical";
            cleanup();
            return;
          }
        }

        if (intent === "horizontal") {
          if (ev.cancelable) ev.preventDefault();
          const now = performance.now();
          const dt = Math.max(1, now - lastTime);
          velocity = (ev.clientX - lastX) / dt;
          lastX = ev.clientX;
          lastTime = now;

          const next = Math.max(0, Math.min(1, startProgress + dx / frameWidth));
          updateDrawerProgress(next);
        }
      };

      const onWindowPointerEnd = () => {
        cleanup();
        if (intent === "horizontal") {
          setIsDrawerDragging(false);
          const snapTarget =
            velocity > 0.22
              ? 1
              : velocity < -0.22
                ? 0
                : drawerProgressRef.current >= 0.28
                  ? 1
                  : 0;
          updateDrawerProgress(snapTarget);
        }
      };

      window.addEventListener("pointermove", onWindowPointerMove, {
        passive: false,
      });
      window.addEventListener("pointerup", onWindowPointerEnd);
      window.addEventListener("pointercancel", onWindowPointerEnd);
      window.addEventListener("blur", onWindowPointerEnd);
      cleanupRef.current = cleanup;
    },
    [enabled, blocked, isGraphMode, appFrameRef, updateDrawerProgress],
  );

  return {
    drawerProgress,
    drawerProgressRef,
    isDrawerDragging,
    openDrawer,
    closeDrawer,
    updateDrawerProgress,
    handleWorkspacePointerDown,
  };
}
