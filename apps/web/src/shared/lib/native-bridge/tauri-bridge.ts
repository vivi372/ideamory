import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import {
  disable as disableAutostart,
  enable as enableAutostart,
  isEnabled as isAutostartEnabled,
} from "@tauri-apps/plugin-autostart";
import { readText as readClipboardText } from "@tauri-apps/plugin-clipboard-manager";
import {
  getCurrent as getCurrentDeepLinks,
  onOpenUrl as onDeepLinkOpenUrl,
} from "@tauri-apps/plugin-deep-link";
import {
  register as registerShortcut,
  unregister as unregisterShortcut,
} from "@tauri-apps/plugin-global-shortcut";
import { openUrl as openExternalBrowserUrl } from "@tauri-apps/plugin-opener";

export const DEFAULT_DESKTOP_SHORTCUT = "CommandOrControl+Shift+I";
export const TAURI_FOCUS_OMNIBAR_EVENT = "ideamory:focus-omnibar";
export const TAURI_CLIPBOARD_URL_EVENT = "ideamory:desktop-clipboard-url";
export const TAURI_DESKTOP_PREFS_EVENT = "ideamory:desktop-prefs-changed";
const DESKTOP_PREFS_STORAGE_KEY = "ideamory_desktop_prefs";
const DEFAULT_WIDGET_SIZE = { width: 400, height: 760 } as const;
const GRAPH_WIDGET_SIZE = { width: 760, height: 560 } as const;

export interface DesktopAppPreferences {
  blurOpacityEnabled: boolean;
  globalShortcut: string;
}

let lastPortraitLogicalSize: { width: number; height: number } = {
  ...DEFAULT_WIDGET_SIZE,
};
let wasGraphMode = false;

/**
 * 현재 런타임이 Tauri 데스크톱 앱 컨텍스트인지 안전하게 판별합니다.
 */
export function isTauri(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return "__TAURI_INTERNALS__" in window;
}

/**
 * 데스크톱 전용 사용자 설정(포커스 이탈 반투명, 글로벌 단축키)을 로컬 스토리지에서 읽습니다.
 */
export function readDesktopPreferences(): DesktopAppPreferences {
  if (typeof window === "undefined") {
    return {
      blurOpacityEnabled: true,
      globalShortcut: DEFAULT_DESKTOP_SHORTCUT,
    };
  }
  try {
    const raw = window.localStorage.getItem(DESKTOP_PREFS_STORAGE_KEY);
    if (!raw) {
      return {
        blurOpacityEnabled: true,
        globalShortcut: DEFAULT_DESKTOP_SHORTCUT,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DesktopAppPreferences>;
    return {
      blurOpacityEnabled:
        typeof parsed.blurOpacityEnabled === "boolean"
          ? parsed.blurOpacityEnabled
          : true,
      globalShortcut:
        typeof parsed.globalShortcut === "string" && parsed.globalShortcut.trim()
          ? parsed.globalShortcut.trim()
          : DEFAULT_DESKTOP_SHORTCUT,
    };
  } catch {
    return {
      blurOpacityEnabled: true,
      globalShortcut: DEFAULT_DESKTOP_SHORTCUT,
    };
  }
}

/**
 * 데스크톱 전용 사용자 설정을 로컬 스토리지에 저장합니다.
 */
export function writeDesktopPreferences(prefs: DesktopAppPreferences): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      DESKTOP_PREFS_STORAGE_KEY,
      JSON.stringify(prefs)
    );
  } catch {
    // 저장소 접근 불가 시 무시
  }
}

export async function getTauriAlwaysOnTop(): Promise<boolean> {
  if (!isTauri()) return false;
  return invoke<boolean>("get_always_on_top_state");
}

export async function setTauriAlwaysOnTop(enabled: boolean): Promise<void> {
  if (!isTauri()) return;
  await invoke("set_always_on_top_state", { enabled });
}

export async function minimizeTauriWindow(): Promise<void> {
  if (!isTauri()) return;
  await getCurrentWindow().minimize();
}

export async function hideTauriToTray(): Promise<void> {
  if (!isTauri()) return;
  await getCurrentWindow().hide();
}

export async function startTauriWindowDragging(): Promise<void> {
  if (!isTauri()) return;
  await getCurrentWindow().startDragging();
}

/**
 * 지식망 모드 전환 시 창을 `760×560` 가로형으로 확장하고,
 * 피드 모드 복귀 시 직전 세로 크기를 복원합니다.
 */
export async function resizeTauriForViewMode(
  isGraphMode: boolean
): Promise<void> {
  if (!isTauri()) return;
  const win = getCurrentWindow();
  if (isGraphMode === wasGraphMode) {
    return;
  }

  try {
    if (isGraphMode) {
      const [physicalSize, scaleFactor] = await Promise.all([
        win.innerSize(),
        win.scaleFactor(),
      ]);
      const logicalWidth = Math.max(
        360,
        Math.round(physicalSize.width / (scaleFactor || 1))
      );
      const logicalHeight = Math.max(
        500,
        Math.round(physicalSize.height / (scaleFactor || 1))
      );
      // 가로형 지식망 크기(760px 근처)가 아닌 경우에만 직전 세로 크기로 기록
      if (logicalWidth < 680) {
        lastPortraitLogicalSize = {
          width: logicalWidth,
          height: logicalHeight,
        };
      }
      wasGraphMode = true;
      await win.setSize(
        new LogicalSize(GRAPH_WIDGET_SIZE.width, GRAPH_WIDGET_SIZE.height)
      );
    } else {
      wasGraphMode = false;
      await win.setSize(
        new LogicalSize(
          lastPortraitLogicalSize.width,
          lastPortraitLogicalSize.height
        )
      );
    }
  } catch {
    // 창 리사이징 실패 시 무시
  }
}

export async function isTauriAutostartEnabled(): Promise<boolean> {
  if (!isTauri()) return false;
  return isAutostartEnabled();
}

export async function setTauriAutostartEnabled(
  enabled: boolean
): Promise<void> {
  if (!isTauri()) return;
  if (enabled) {
    await enableAutostart();
  } else {
    await disableAutostart();
  }
  await invoke("sync_autostart_tray", { enabled });
}

export async function registerTauriGlobalShortcut(
  shortcut: string,
  onTrigger: () => void
): Promise<void> {
  if (!isTauri()) return;
  await registerShortcut(shortcut, (event) => {
    if (event.state === "Pressed") {
      onTrigger();
    }
  });
}

export async function unregisterTauriGlobalShortcut(
  shortcut: string
): Promise<void> {
  if (!isTauri() || !shortcut) return;
  try {
    await unregisterShortcut(shortcut);
  } catch {
    // 미등록 단축키 해제 시 무시
  }
}

/**
 * 글로벌 단축키 입력 시 창 표시/숨김을 토글하고, 열렸다면 `true`를 반환합니다.
 */
export async function toggleTauriWindowVisibility(): Promise<boolean> {
  if (!isTauri()) return false;
  const win = getCurrentWindow();
  const [visible, minimized, focused] = await Promise.all([
    win.isVisible(),
    win.isMinimized(),
    win.isFocused(),
  ]);

  if (visible && !minimized && focused) {
    await win.hide();
    return false;
  }

  await win.unminimize();
  await win.show();
  await win.setFocus();
  return true;
}

/**
 * 글로벌 단축키 트리거 시 창을 토글하고, 창이 열렸을 때 옴니바 포커스 및 클립보드 URL 감지를 요청합니다.
 */
export function triggerTauriShortcutAction(): void {
  void toggleTauriWindowVisibility().then(async (opened) => {
    if (!opened || typeof window === "undefined") {
      return;
    }
    window.dispatchEvent(new CustomEvent(TAURI_FOCUS_OMNIBAR_EVENT));
    const url = await readTauriClipboardUrl();
    if (url) {
      window.dispatchEvent(
        new CustomEvent<string>(TAURI_CLIPBOARD_URL_EVENT, { detail: url })
      );
    }
  });
}

/**
 * OS 클립보드 텍스트가 `http://` 또는 `https://` URL이면 정제된 문자열을 반환합니다.
 */
export async function readTauriClipboardUrl(): Promise<string | null> {
  if (!isTauri()) return null;
  try {
    const raw = await readClipboardText();
    const trimmed = raw?.trim();
    if (!trimmed || /\s/.test(trimmed)) {
      return null;
    }
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function openExternalUrl(url: string): Promise<void> {
  if (!isTauri()) return;
  await openExternalBrowserUrl(url);
}

export async function subscribeTauriEvent<T>(
  eventName: string,
  handler: (payload: T) => void
): Promise<UnlistenFn> {
  if (!isTauri()) {
    return () => undefined;
  }
  return listen<T>(eventName, (event) => {
    handler(event.payload);
  });
}

export async function subscribeTauriFocusChange(
  handler: (focused: boolean) => void
): Promise<UnlistenFn> {
  if (!isTauri()) {
    return () => undefined;
  }
  return getCurrentWindow().onFocusChanged(({ payload }) => {
    handler(payload);
  });
}

/**
 * 콜드 스타트·실행 중 수신되는 `ideamory://` 딥링크 URL을 단일 구독으로 연결합니다.
 */
export async function subscribeTauriDeepLink(
  handler: (url: string) => void
): Promise<UnlistenFn> {
  if (!isTauri()) {
    return () => undefined;
  }

  const unlisteners: UnlistenFn[] = [];

  try {
    const pendingUrls = await invoke<string[]>("consume_pending_deep_links");
    pendingUrls.forEach((url) => handler(url));
  } catch {
    // 무시
  }

  try {
    const initialUrls = await getCurrentDeepLinks();
    initialUrls?.forEach((url) => handler(url));
  } catch {
    // 무시
  }

  try {
    const unlistenPlugin = await onDeepLinkOpenUrl((urls) => {
      urls.forEach((url) => handler(url));
    });
    unlisteners.push(unlistenPlugin);
  } catch {
    // 무시
  }

  try {
    const unlistenEvent = await listen<string>(
      "ideamory://deep-link-received",
      (event) => {
        if (event.payload) {
          handler(event.payload);
        }
      }
    );
    unlisteners.push(unlistenEvent);
  } catch {
    // 무시
  }

  return () => {
    unlisteners.forEach((fn) => fn());
  };
}
