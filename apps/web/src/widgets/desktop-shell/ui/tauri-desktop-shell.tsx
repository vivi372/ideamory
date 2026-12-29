"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Minus, Pin, X } from "lucide-react";
import {
  TAURI_CLIPBOARD_URL_EVENT,
  TAURI_DESKTOP_PREFS_EVENT,
  TAURI_FOCUS_OMNIBAR_EVENT,
  getTauriAlwaysOnTop,
  hideTauriToTray,
  isTauri,
  minimizeTauriWindow,
  readDesktopPreferences,
  readTauriClipboardUrl,
  registerTauriGlobalShortcut,
  setTauriAlwaysOnTop,
  startTauriWindowDragging,
  subscribeTauriEvent,
  subscribeTauriFocusChange,
  triggerTauriShortcutAction,
  unregisterTauriGlobalShortcut,
  writeDesktopPreferences,
} from "@/shared/lib/native-bridge";

interface TauriDesktopShellProps {
  children: ReactNode;
}

/**
 * Tauri 데스크톱 위젯 전용 셸입니다.
 * - 상단 `32px` 고정 커스텀 타이틀바(드래그, 항상 위에 고정, 최소화, 트레이 숨김)와
 *   하단 웹뷰(`calc(100vh - 32px)`)를 분리해 드로어 닫기 버튼과의 충돌을 방지합니다.
 * - 포커스 이탈(Blur) 시 투명도를 `0.55`로 낮추고, 호버/포커스 시 `1.0`으로 복원합니다.
 * - 글로벌 단축키 토글, 열림 시 옴니바 자동 포커스 및 OS 클립보드 URL 감지를 조율합니다.
 */
export function TauriDesktopShell({ children }: TauriDesktopShellProps) {
  const [mountedInTauri, setMountedInTauri] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [blurOpacityEnabled, setBlurOpacityEnabled] = useState(true);

  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    setMountedInTauri(true);
    const prevHtmlBg = document.documentElement.style.background;
    const prevBodyBg = document.body.style.background;
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";

    const prefs = readDesktopPreferences();
    setBlurOpacityEnabled(prefs.blurOpacityEnabled);

    let activeShortcut = prefs.globalShortcut;
    let isDisposed = false;
    let unlistenFocus: (() => void) | undefined;
    let unlistenPin: (() => void) | undefined;
    let unlistenOmnibar: (() => void) | undefined;

    const dispatchClipboardCheck = async () => {
      const url = await readTauriClipboardUrl();
      if (url) {
        window.dispatchEvent(
          new CustomEvent<string>(TAURI_CLIPBOARD_URL_EVENT, { detail: url })
        );
      }
    };

    void registerTauriGlobalShortcut(
      activeShortcut,
      triggerTauriShortcutAction
    ).catch(() => undefined);

    void getTauriAlwaysOnTop().then((pinned) => {
      if (!isDisposed) {
        setAlwaysOnTop(pinned);
      }
    });

    void subscribeTauriFocusChange((focused) => {
      setIsFocused(focused);
      if (focused) {
        void dispatchClipboardCheck();
      }
    }).then((unlisten) => {
      if (isDisposed) {
        unlisten();
        return;
      }
      unlistenFocus = unlisten;
    });

    void subscribeTauriEvent<boolean>(
      "ideamory://always-on-top-changed",
      (pinned) => {
        setAlwaysOnTop(pinned);
      }
    ).then((unlisten) => {
      if (isDisposed) {
        unlisten();
        return;
      }
      unlistenPin = unlisten;
    });

    void subscribeTauriEvent("ideamory://focus-omnibar", () => {
      window.dispatchEvent(new CustomEvent(TAURI_FOCUS_OMNIBAR_EVENT));
      void dispatchClipboardCheck();
    }).then((unlisten) => {
      if (isDisposed) {
        unlisten();
        return;
      }
      unlistenOmnibar = unlisten;
    });

    const handlePrefsChanged = () => {
      const nextPrefs = readDesktopPreferences();
      setBlurOpacityEnabled(nextPrefs.blurOpacityEnabled);
      if (nextPrefs.globalShortcut !== activeShortcut) {
        const prev = activeShortcut;
        activeShortcut = nextPrefs.globalShortcut;
        void unregisterTauriGlobalShortcut(prev).then(() =>
          registerTauriGlobalShortcut(
            activeShortcut,
            triggerTauriShortcutAction
          ).catch(async () => {
            activeShortcut = prev;
            writeDesktopPreferences({
              ...nextPrefs,
              globalShortcut: prev,
            });
            await registerTauriGlobalShortcut(
              prev,
              triggerTauriShortcutAction
            ).catch(() => undefined);
          })
        );
      }
    };

    window.addEventListener(TAURI_DESKTOP_PREFS_EVENT, handlePrefsChanged);

    return () => {
      isDisposed = true;
      document.documentElement.style.background = prevHtmlBg;
      document.body.style.background = prevBodyBg;
      window.removeEventListener(TAURI_DESKTOP_PREFS_EVENT, handlePrefsChanged);
      unlistenFocus?.();
      unlistenPin?.();
      unlistenOmnibar?.();
      void unregisterTauriGlobalShortcut(activeShortcut);
    };
  }, []);

  if (!mountedInTauri) {
    return <>{children}</>;
  }

  const effectiveOpacity =
    blurOpacityEnabled && !isFocused && !isHovered ? 0.55 : 1;

  const handleTogglePin = () => {
    const next = !alwaysOnTop;
    setAlwaysOnTop(next);
    void setTauriAlwaysOnTop(next);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={
        {
          opacity: effectiveOpacity,
          "--app-viewport-height": "calc(100vh - 32px)",
        } as React.CSSProperties
      }
      className="h-screen w-screen flex flex-col overflow-hidden bg-[#F7F3EC] transition-opacity duration-200 border border-[#2E2620]/10"
    >
      {/* 상단 32px 고정 커스텀 타이틀바 */}
      <header className="h-8 shrink-0 flex items-center justify-between px-2.5 bg-[#F2ECE1] border-b border-[#2E2620]/[0.08] select-none">
        <div
          onPointerDown={(e) => {
            if (e.button === 0) {
              void startTauriWindowDragging();
            }
          }}
          className="flex-1 h-full flex items-center gap-1.5 cursor-grab active:cursor-grabbing"
        >
          <span className="font-editorial text-[12.5px] font-semibold tracking-tight text-[#2E2620]/85">
            Ideamory
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleTogglePin}
            aria-label={alwaysOnTop ? "항상 위에 고정 해제" : "항상 위에 고정"}
            title={alwaysOnTop ? "항상 위에 고정 해제" : "항상 위에 고정"}
            className={`w-7 h-6 rounded-md flex items-center justify-center transition-colors ${
              alwaysOnTop
                ? "bg-[#457171]/15 text-[#457171]"
                : "text-[#2E2620]/50 hover:bg-[#2E2620]/[0.07] hover:text-[#2E2620]"
            }`}
          >
            <Pin
              className={`w-3.5 h-3.5 transition-transform ${
                alwaysOnTop ? "rotate-0 fill-[#457171]/20" : "rotate-45"
              }`}
              strokeWidth={1.5}
            />
          </button>

          <button
            type="button"
            onClick={() => void minimizeTauriWindow()}
            aria-label="최소화"
            title="최소화"
            className="w-7 h-6 rounded-md flex items-center justify-center text-[#2E2620]/55 hover:bg-[#2E2620]/[0.07] hover:text-[#2E2620] transition-colors"
          >
            <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => void hideTauriToTray()}
            aria-label="트레이로 숨기기"
            title="트레이로 숨기기"
            className="w-7 h-6 rounded-md flex items-center justify-center text-[#2E2620]/55 hover:bg-[#A63A32]/15 hover:text-[#A63A32] transition-colors"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* 하단 웹뷰 영역 (타이틀바 32px 제외) */}
      <div className="h-[calc(100vh-32px)] w-full overflow-hidden relative flex flex-col">
        {children}
      </div>
    </div>
  );
}
