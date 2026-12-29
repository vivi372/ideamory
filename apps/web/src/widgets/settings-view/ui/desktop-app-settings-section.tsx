"use client";

import { useEffect, useState } from "react";
import { Monitor } from "lucide-react";
import {
  DEFAULT_DESKTOP_SHORTCUT,
  isTauri,
  isTauriAutostartEnabled,
  readDesktopPreferences,
  registerTauriGlobalShortcut,
  setTauriAutostartEnabled,
  subscribeTauriEvent,
  toggleTauriWindowVisibility,
  unregisterTauriGlobalShortcut,
  writeDesktopPreferences,
} from "@/shared/lib/native-bridge";
import {
  TAURI_CLIPBOARD_URL_EVENT,
  TAURI_DESKTOP_PREFS_EVENT,
  TAURI_FOCUS_OMNIBAR_EVENT,
} from "@/widgets/desktop-shell";

const ICON_STROKE = 1.25;

interface DesktopAppSettingsSectionProps {
  showToast: (msg: string) => void;
}

/**
 * Tauri 데스크톱 위젯 환경(`isTauri() === true`)에서만 노출되는
 * `[데스크톱 앱 설정]`(OS 시작 시 자동 실행, 글로벌 단축키, 포커스 이탈 반투명) 섹션입니다.
 */
export function DesktopAppSettingsSection({
  showToast,
}: DesktopAppSettingsSectionProps) {
  const [visible, setVisible] = useState(false);
  const [autostart, setAutostart] = useState(false);
  const [blurOpacityEnabled, setBlurOpacityEnabled] = useState(true);
  const [shortcutInput, setShortcutInput] = useState(DEFAULT_DESKTOP_SHORTCUT);
  const [appliedShortcut, setAppliedShortcut] = useState(
    DEFAULT_DESKTOP_SHORTCUT
  );
  const [isUpdatingAutostart, setIsUpdatingAutostart] = useState(false);
  const [isUpdatingShortcut, setIsUpdatingShortcut] = useState(false);

  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    setVisible(true);
    const prefs = readDesktopPreferences();
    setBlurOpacityEnabled(prefs.blurOpacityEnabled);
    setShortcutInput(prefs.globalShortcut);
    setAppliedShortcut(prefs.globalShortcut);

    let disposed = false;
    let unlistenAutostart: (() => void) | undefined;

    void isTauriAutostartEnabled()
      .then((enabled) => {
        if (!disposed) {
          setAutostart(enabled);
        }
      })
      .catch(() => undefined);

    void subscribeTauriEvent<boolean>(
      "ideamory://autostart-changed",
      (enabled) => {
        if (!disposed) {
          setAutostart(enabled);
        }
      }
    ).then((unlisten) => {
      if (disposed) {
        unlisten();
        return;
      }
      unlistenAutostart = unlisten;
    });

    return () => {
      disposed = true;
      unlistenAutostart?.();
    };
  }, []);

  if (!visible) {
    return null;
  }

  const handleToggleAutostart = async () => {
    if (isUpdatingAutostart) return;
    const next = !autostart;
    setIsUpdatingAutostart(true);
    try {
      await setTauriAutostartEnabled(next);
      setAutostart(next);
      showToast(
        next
          ? "OS 시작 시 자동 실행을 켰습니다."
          : "OS 시작 시 자동 실행을 껐습니다."
      );
    } catch {
      showToast("자동 실행 설정을 변경하지 못했습니다.");
    } finally {
      setIsUpdatingAutostart(false);
    }
  };

  const handleToggleBlurOpacity = () => {
    const next = !blurOpacityEnabled;
    setBlurOpacityEnabled(next);
    writeDesktopPreferences({
      blurOpacityEnabled: next,
      globalShortcut: appliedShortcut,
    });
    window.dispatchEvent(new CustomEvent(TAURI_DESKTOP_PREFS_EVENT));
    showToast(
      next
        ? "포커스 이탈 시 반투명 효과를 켰습니다."
        : "포커스 이탈 시 반투명 효과를 껐습니다."
    );
  };

  const handleApplyShortcut = async () => {
    const candidate = shortcutInput.trim();
    if (!candidate) {
      showToast("단축키 조합을 입력해 주세요. (예: CommandOrControl+Shift+I)");
      return;
    }
    if (candidate === appliedShortcut || isUpdatingShortcut) {
      return;
    }

    setIsUpdatingShortcut(true);
    const prev = appliedShortcut;
    const noopTrigger = () => {
      void toggleTauriWindowVisibility().then((opened) => {
        if (opened) {
          window.dispatchEvent(new CustomEvent(TAURI_FOCUS_OMNIBAR_EVENT));
          window.dispatchEvent(new CustomEvent(TAURI_CLIPBOARD_URL_EVENT));
        }
      });
    };

    try {
      await unregisterTauriGlobalShortcut(prev);
      await registerTauriGlobalShortcut(candidate, noopTrigger);
      await unregisterTauriGlobalShortcut(candidate);

      writeDesktopPreferences({
        blurOpacityEnabled,
        globalShortcut: candidate,
      });
      setAppliedShortcut(candidate);
      window.dispatchEvent(new CustomEvent(TAURI_DESKTOP_PREFS_EVENT));
      showToast(`글로벌 단축키가 ${candidate}로 변경되었습니다.`);
    } catch {
      // 신규 단축키 등록 실패 시 이전 단축키 복원
      writeDesktopPreferences({
        blurOpacityEnabled,
        globalShortcut: prev,
      });
      setShortcutInput(prev);
      window.dispatchEvent(new CustomEvent(TAURI_DESKTOP_PREFS_EVENT));
      showToast(
        "유효하지 않거나 다른 앱에서 사용 중인 단축키입니다. 이전 설정으로 복원했습니다."
      );
    } finally {
      setIsUpdatingShortcut(false);
    }
  };

  return (
    <section className="space-y-2.5">
      <h2 className="font-editorial text-[13px] font-semibold text-[#2E2620]/60 flex items-center gap-1.5">
        <Monitor className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
        데스크톱 앱 설정
      </h2>

      <div className="bg-[#EDE7DC]/70 rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-medium text-[#2E2620]">
              OS 시작 시 자동 실행
            </div>
            <p className="text-[11.5px] text-[#2E2620]/50 mt-0.5">
              부팅 후 시스템 트레이에서 즉시 위젯을 대기합니다.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autostart}
            disabled={isUpdatingAutostart}
            onClick={() => void handleToggleAutostart()}
            className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              autostart ? "bg-[#437273]" : "bg-[#2E2620]/20"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                autostart ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="pt-3 border-t border-[#2E2620]/[0.07] flex items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-medium text-[#2E2620]">
              포커스 이탈 시 반투명
            </div>
            <p className="text-[11.5px] text-[#2E2620]/50 mt-0.5">
              다른 창 작업 중 투명도를 55%로 낮춰 뒤쪽 화면을 비춥니다.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={blurOpacityEnabled}
            onClick={handleToggleBlurOpacity}
            className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              blurOpacityEnabled ? "bg-[#437273]" : "bg-[#2E2620]/20"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                blurOpacityEnabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="pt-3 border-t border-[#2E2620]/[0.07] space-y-2">
          <div>
            <div className="text-[13px] font-medium text-[#2E2620]">
              글로벌 단축키
            </div>
            <p className="text-[11.5px] text-[#2E2620]/50 mt-0.5">
              다른 앱 사용 중 창 열기/숨기기 토글 (현재: {appliedShortcut})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={shortcutInput}
              onChange={(e) => setShortcutInput(e.target.value)}
              placeholder="CommandOrControl+Shift+I"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-[#F7F3EC] border border-[#2E2620]/15 text-[12.5px] text-[#2E2620] focus:outline-none focus:border-[#437273]"
            />
            <button
              type="button"
              disabled={
                isUpdatingShortcut || shortcutInput.trim() === appliedShortcut
              }
              onClick={() => void handleApplyShortcut()}
              className="tactile-card tactile-press px-3 py-1.5 rounded-xl text-[12px] font-semibold text-[#2E2620] disabled:opacity-45 shrink-0"
            >
              적용
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
