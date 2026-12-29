"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Link2,
  Pencil,
  PenLine,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { OmnibarMode } from "@/features/memo-capture";
import { triggerMechanicalTick } from "@/shared/lib/sound-tick";

const ICON_STROKE = 1.25;
const MODE_ORDER: OmnibarMode[] = ["memo", "search", "ai"];

const MODE_META: Record<OmnibarMode, { label: string; placeholder: string }> = {
  memo: { label: "메모", placeholder: "생각 적기... (@카테고리)" },
  search: { label: "검색", placeholder: "메모 검색..." },
  ai: { label: "AI", placeholder: "AI에게 물어보기..." },
};

function ModeIcon({ mode }: { mode: OmnibarMode }) {
  if (mode === "memo") {
    return <PenLine className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />;
  }
  if (mode === "search") {
    return <Search className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />;
  }
  return <Sparkles className="w-[18px] h-[18px]" strokeWidth={ICON_STROKE} />;
}

export interface ThumbOmnibarProps {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  mode: OmnibarMode;
  /** 지식망 모드(`viewMode === 'graph'`)에서는 검색·AI 모드 전환을 차단하고 메모 전용으로 고정합니다. */
  memoOnly?: boolean;
  onModeChange: (mode: OmnibarMode) => void;
  value: string;
  drafts: Record<OmnibarMode, string>;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isEditing: boolean;
  onCancelEdit: () => void;
  clipboardUrl: string | null;
  onPasteClipboard: () => void;
  onDismissClipboard: () => void;
}

/**
 * 하단 썸존 3모드(`메모 · 검색 · AI`) 3D 드럼 롤링 플로팅 옴니바입니다.
 * 멀티라인 전환 시 `textarea`가 언마운트되지 않도록 CSS Grid 위치만 변경하여 한글 IME 조합 포커스를 유지합니다.
 */
export function ThumbOmnibar({
  inputRef,
  audioCtxRef,
  mode,
  memoOnly = false,
  onModeChange,
  value,
  drafts,
  onChange,
  onSubmit,
  isEditing,
  onCancelEdit,
  clipboardUrl,
  onPasteClipboard,
  onDismissClipboard,
}: ThumbOmnibarProps) {
  const [isDrumActive, setIsDrumActive] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isMultiline, setIsMultiline] = useState(false);
  const [springPulse, setSpringPulse] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const lastYRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const didHoldRef = useRef<boolean>(false);
  const dragYRef = useRef<number>(0);
  const lastTickStepRef = useRef<number>(0);
  const cleanupListenersRef = useRef<(() => void) | null>(null);
  const modeRef = useRef<OmnibarMode>(mode);
  const onModeChangeRef = useRef(onModeChange);

  modeRef.current = mode;
  onModeChangeRef.current = onModeChange;

  useEffect(() => {
    const el = inputRef.current;
    if (!el || isDrumActive) return;

    if (value.length === 0) {
      el.style.height = "auto";
      setIsMultiline(false);
      return;
    }

    el.style.height = "auto";
    const scrollH = el.scrollHeight;
    el.style.height = `${Math.min(scrollH, 136)}px`;

    setIsMultiline((prev) => {
      if (value.includes("\n") || scrollH > 34) return true;
      if (prev && !value.includes("\n") && scrollH <= 34 && value.length <= 20) {
        return false;
      }
      return prev;
    });
  }, [value, isEditing, isDrumActive, inputRef]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      if (cleanupListenersRef.current) cleanupListenersRef.current();
    };
  }, []);

  const triggerSpringSettle = () => {
    setSpringPulse(true);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setSpringPulse(false), 380);
  };

  const STEP_PX = 42;
  const continuousStep = isDrumActive ? dragY / STEP_PX : 0;
  const snappedStep = Math.round(continuousStep);

  const getModeByOffset = (
    offset: number,
    baseMode: OmnibarMode = mode,
  ): OmnibarMode => {
    const baseIdx = MODE_ORDER.indexOf(baseMode);
    const idx =
      (((baseIdx - offset) % MODE_ORDER.length) + MODE_ORDER.length) %
      MODE_ORDER.length;
    return MODE_ORDER[idx];
  };

  const handleDrumPointerDown = (e: React.PointerEvent) => {
    if (isEditing || memoOnly) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (cleanupListenersRef.current) cleanupListenersRef.current();

    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    didHoldRef.current = false;
    dragYRef.current = 0;
    lastTickStepRef.current = 0;
    setDragY(0);

    const activateDrum = () => {
      if (didHoldRef.current) return;
      didHoldRef.current = true;
      setIsDrumActive(true);
      triggerMechanicalTick(audioCtxRef);
    };

    holdTimerRef.current = window.setTimeout(activateDrum, 190);

    const handleWindowPointerMove = (ev: PointerEvent) => {
      const totalDelta = ev.clientY - startYRef.current;
      if (!didHoldRef.current) {
        if (Math.abs(totalDelta) >= 12) {
          if (holdTimerRef.current) {
            window.clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
          }
          activateDrum();
        } else {
          return;
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastTimeRef.current);
      const dy = ev.clientY - lastYRef.current;
      velocityRef.current = dy / dt;
      lastYRef.current = ev.clientY;
      lastTimeRef.current = now;

      dragYRef.current += dy;
      setDragY(dragYRef.current);

      const stepNow = Math.round(dragYRef.current / STEP_PX);
      if (stepNow !== lastTickStepRef.current) {
        lastTickStepRef.current = stepNow;
        triggerMechanicalTick(audioCtxRef);
      }
    };

    const handleWindowWheel = (ev: WheelEvent) => {
      if (!didHoldRef.current) return;
      ev.preventDefault();
      const now = performance.now();
      if (now - wheelLockRef.current < 90) return;
      wheelLockRef.current = now;

      const stepDelta = ev.deltaY > 0 ? -STEP_PX : STEP_PX;
      const nextY =
        Math.round(dragYRef.current / STEP_PX) * STEP_PX + stepDelta;
      dragYRef.current = nextY;
      velocityRef.current = 0;
      setDragY(nextY);

      const stepNow = Math.round(nextY / STEP_PX);
      if (stepNow !== lastTickStepRef.current) {
        lastTickStepRef.current = stepNow;
        triggerMechanicalTick(audioCtxRef);
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
      window.removeEventListener("wheel", handleWindowWheel);
      cleanupListenersRef.current = null;
    };

    const handleWindowPointerUp = () => {
      if (holdTimerRef.current) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      cleanup();

      const activeMode = modeRef.current;
      if (didHoldRef.current) {
        const vel = velocityRef.current;
        let targetStep = Math.round(dragYRef.current / STEP_PX);
        if (Math.abs(vel) > 0.65) {
          const flingDir = vel > 0 ? 1 : -1;
          const bonus = Math.abs(vel) > 1.35 ? 2 : 1;
          if (Math.sign(targetStep) !== flingDir || targetStep === 0) {
            targetStep += flingDir * bonus;
          }
        }
        const nextMode = getModeByOffset(targetStep, activeMode);
        setIsDrumActive(false);
        setDragY(0);
        dragYRef.current = 0;
        didHoldRef.current = false;

        if (nextMode !== activeMode) {
          triggerMechanicalTick(audioCtxRef);
          onModeChangeRef.current(nextMode);
          triggerSpringSettle();
        }
      } else {
        const idx = MODE_ORDER.indexOf(activeMode);
        const nextMode = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
        triggerMechanicalTick(audioCtxRef);
        onModeChangeRef.current(nextMode);
        triggerSpringSettle();
      }
    };

    window.addEventListener("pointermove", handleWindowPointerMove);
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);
    window.addEventListener("wheel", handleWindowWheel, { passive: false });
    cleanupListenersRef.current = cleanup;
  };

  const handleIconWheel = (e: React.WheelEvent) => {
    if (isEditing || memoOnly || didHoldRef.current) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 180) return;
    wheelLockRef.current = now;
    const idx = MODE_ORDER.indexOf(mode);
    const nextMode =
      MODE_ORDER[
        (idx + (e.deltaY > 0 ? 1 : -1) + MODE_ORDER.length) % MODE_ORDER.length
      ];
    triggerMechanicalTick(audioCtxRef);
    onModeChange(nextMode);
    triggerSpringSettle();
  };

  const effectiveMode: OmnibarMode = memoOnly ? "memo" : mode;
  const isAi = effectiveMode === "ai";
  const hasText = value.trim().length > 0;
  const activeDrumMode =
    isDrumActive && !memoOnly ? getModeByOffset(snappedStep) : effectiveMode;

  return (
    <div
      data-no-swipe="true"
      className="absolute bottom-4 left-0 right-0 z-30 px-4 pointer-events-none"
    >
      <div className="max-w-2xl mx-auto relative pointer-events-auto">
        {/* Edit-Mode Floating Pill Chip */}
        {isEditing && (
          <div className="mb-2 flex justify-center animate-pill-up">
            <div className="tactile-card inline-flex items-center gap-2 rounded-full pl-3 pr-2 py-1 text-[12px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#437273]">
                <Pencil className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                메모 수정 중
              </span>
              <span className="text-[#2E2620]/20">|</span>
              <button
                type="button"
                onClick={onCancelEdit}
                className="inline-flex items-center gap-0.5 text-[#2E2620]/60 hover:text-[#2E2620] font-medium pr-0.5"
              >
                <span>취소</span>
                <X className="w-3 h-3" strokeWidth={ICON_STROKE} />
              </button>
            </div>
          </div>
        )}

        {/* Clipboard Link Pill Chip */}
        {clipboardUrl && !isDrumActive && !isEditing && (
          <div className="mb-2 flex justify-center animate-pill-up">
            <div className="tactile-card tactile-press inline-flex items-center gap-1.5 max-w-full rounded-full pl-3 pr-2 py-1 text-[12px]">
              <button
                type="button"
                onClick={onPasteClipboard}
                className="inline-flex items-center gap-1.5 min-w-0 text-[#2E2620] hover:text-[#437273]"
              >
                <Link2
                  className="w-3.5 h-3.5 text-[#437273] shrink-0"
                  strokeWidth={ICON_STROKE}
                />
                <span className="font-medium shrink-0">링크 붙여넣기</span>
                <span className="text-[#2E2620]/45 truncate max-w-[140px]">
                  {clipboardUrl.replace(/^https?:\/\//, "")}
                </span>
              </button>
              <button
                type="button"
                onClick={onDismissClipboard}
                aria-label="닫기"
                className="p-0.5 text-[#2E2620]/45 hover:text-[#2E2620]"
              >
                <X className="w-3 h-3" strokeWidth={ICON_STROKE} />
              </button>
            </div>
          </div>
        )}

        {/* 3D Perspective Drum Container */}
        <div className="relative" style={{ perspective: "900px" }}>
          {isDrumActive && !isEditing && !memoOnly ? (
            <div className="relative h-[54px] flex items-center justify-center">
              {[-1, 0, 1].map((slotOffset) => {
                const frac = continuousStep - snappedStep;
                const pos = slotOffset + frac;
                const absPos = Math.abs(pos);
                const cardMode = getModeByOffset(snappedStep - slotOffset);
                const isCenter = slotOffset === 0;
                const previewDraft = drafts[cardMode];

                return (
                  <div
                    key={slotOffset}
                    style={{
                      transform: `translateY(${pos * 26}px) rotateX(${-pos * 26}deg) scale(${
                        isCenter
                          ? 1.03 - absPos * 0.06
                          : Math.max(0.88, 0.94 - absPos * 0.04)
                      })`,
                      opacity: Math.max(0.35, 1 - Math.pow(absPos, 1.45) * 0.52),
                      zIndex: isCenter ? 20 : 10,
                      boxShadow: isCenter ? "0 3px 0 #2E2620" : "none",
                      border: isCenter
                        ? "1px solid rgba(46, 38, 32, 0.08)"
                        : "1px solid rgba(46, 38, 32, 0.05)",
                    }}
                    className={`absolute inset-x-0 h-[52px] rounded-[20px] px-3 flex items-center gap-2 pointer-events-none ${
                      isCenter
                        ? cardMode === "ai"
                          ? "bg-[#E6EFEF] text-[#2E2620]"
                          : "bg-[#FDFBF7] text-[#2E2620]"
                        : "bg-[#EDE7DC] text-[#2E2620]/55"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 shrink-0 flex items-center justify-center ${
                        cardMode === "ai" && isCenter ? "text-[#437273]" : ""
                      }`}
                    >
                      <ModeIcon mode={cardMode} />
                    </div>
                    <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                      <span className="text-[13.5px] truncate">
                        {previewDraft ? (
                          <span className="text-[#2E2620]">{previewDraft}</span>
                        ) : (
                          <span className="text-[#2E2620]/45">
                            {MODE_META[cardMode].placeholder}
                          </span>
                        )}
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          isCenter
                            ? cardMode === "ai"
                              ? "bg-[#96BCBC]/45 text-[#234344]"
                              : "bg-[#EDE7DC] text-[#2E2620]"
                            : "text-[#2E2620]/45"
                        }`}
                      >
                        {MODE_META[cardMode].label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="relative">
              {!isEditing && !memoOnly && (
                <>
                  <div className="absolute left-3.5 right-3.5 -top-[4px] h-5 rounded-[16px] bg-[#EDE7DC] scale-[0.95] pointer-events-none" />
                  <div className="absolute left-3.5 right-3.5 -bottom-[4px] h-5 rounded-[16px] bg-[#EDE7DC] scale-[0.95] pointer-events-none" />
                </>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSubmit();
                }}
                style={{
                  border: "1px solid rgba(46, 38, 32, 0.08)",
                  boxShadow: "0 3px 0 #2E2620",
                  transition:
                    "transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 260ms ease",
                  transform: springPulse ? "scale(1.02)" : "scale(1)",
                }}
                className={`relative z-10 rounded-[20px] grid grid-cols-[auto_1fr_auto] items-center ${
                  isAi && !isEditing ? "bg-[#E6EFEF]" : "bg-[#FDFBF7]"
                } ${isMultiline ? "px-3.5 pt-2.5 pb-2 gap-y-1" : "px-2.5 py-2 gap-x-1.5"}`}
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && isEditing) {
                      e.preventDefault();
                      onCancelEdit();
                      return;
                    }
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      onSubmit();
                    }
                  }}
                  placeholder={
                    isEditing
                      ? "메모 수정..."
                      : MODE_META[effectiveMode].placeholder
                  }
                  className={`min-w-0 w-full bg-transparent text-[13.5px] leading-[21px] text-[#2E2620] placeholder:text-[#2E2620]/40 focus:outline-none py-1 resize-none max-h-[136px] overflow-y-auto ${
                    isMultiline
                      ? "col-span-3 row-start-1"
                      : isEditing
                        ? "col-start-1 col-span-2 row-start-1 pl-2"
                        : "col-start-2 row-start-1"
                  }`}
                />

                {!isEditing ? (
                  memoOnly ? (
                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#2E2620]/65 ${
                        isMultiline
                          ? "col-start-1 row-start-2 -ml-1"
                          : "col-start-1 row-start-1"
                      }`}
                    >
                      <ModeIcon mode="memo" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      onPointerDown={handleDrumPointerDown}
                      onWheel={handleIconWheel}
                      aria-label={`${MODE_META[effectiveMode].label} 모드 전환`}
                      title="탭하거나 길게 눌러 드래그·휠로 모드 전환"
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center select-none touch-none transition-colors ${
                        isMultiline
                          ? "col-start-1 row-start-2 -ml-1"
                          : "col-start-1 row-start-1"
                      } ${
                        isAi
                          ? "text-[#437273] bg-[#96BCBC]/25 hover:bg-[#96BCBC]/40"
                          : "text-[#2E2620]/70 hover:bg-[#EDE7DC]"
                      }`}
                    >
                      <ModeIcon mode={activeDrumMode} />
                    </button>
                  )
                ) : isMultiline ? (
                  <span className="col-start-1 row-start-2 -ml-1 w-8 h-8 shrink-0 flex items-center justify-center text-[#437273]">
                    <Pencil className="w-4 h-4" strokeWidth={ICON_STROKE} />
                  </span>
                ) : null}

                {isMultiline && !isEditing && !memoOnly && (
                  <div
                    onPointerDown={handleDrumPointerDown}
                    onWheel={handleIconWheel}
                    className="col-start-2 row-start-2 h-8 select-none touch-none"
                  />
                )}

                <button
                  type="submit"
                  onPointerDown={(e) => e.stopPropagation()}
                  disabled={!hasText}
                  aria-label={isEditing ? "수정 완료" : MODE_META[effectiveMode].label}
                  className={`shrink-0 rounded-full flex items-center justify-center transition-all duration-200 ${
                    isMultiline
                      ? "col-start-3 row-start-2"
                      : "col-start-3 row-start-1"
                  } ${
                    hasText
                      ? isEditing || isAi
                        ? "w-8 h-8 bg-[#96BCBC] hover:bg-[#85B0B0] text-[#234344] scale-100 opacity-100 active:scale-95"
                        : "w-8 h-8 bg-[#E6DED1] hover:bg-[#DBD1C0] text-[#2E2620] scale-100 opacity-100 active:scale-95"
                      : isMultiline
                        ? "w-8 h-8 scale-75 opacity-0 pointer-events-none"
                        : "w-0 h-8 scale-75 opacity-0 overflow-hidden pointer-events-none"
                  }`}
                >
                  {isEditing ? (
                    <Check className="w-4 h-4" strokeWidth={1.6} />
                  ) : (
                    <ArrowUp className="w-4 h-4" strokeWidth={1.6} />
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
