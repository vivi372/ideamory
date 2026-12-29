import { create } from "zustand";

export interface McpMockConfig {
  active: boolean;
  read: boolean;
  write: boolean;
  captureCategory: string;
  maskedKey: string | null;
  revealedKey: string | null;
}

export interface ByokMockConfig {
  apiKey: string;
  verified: boolean;
  testing: boolean;
  model: string;
  saved: boolean;
}

interface ByokMcpMockState {
  mcp: McpMockConfig;
  byok: ByokMockConfig;
  updateMcp: (
    updater: McpMockConfig | ((prev: McpMockConfig) => McpMockConfig),
  ) => void;
  updateByok: (
    updater: ByokMockConfig | ((prev: ByokMockConfig) => ByokMockConfig),
  ) => void;
  issueMcpKey: () => void;
  revokeMcpKey: () => void;
  testByokConnection: (onDone?: () => void) => void;
  restoreDefaultByok: () => void;
}

function generateMockMcpKey(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let rand = "";
  for (let i = 0; i < 24; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `idm_live_${rand}`;
}

/**
 * 후속 2·3단계 실제 API/BYOK 연동 전 단독 테스트용 MCP & BYOK 상태 스텁 스토어입니다.
 * 실제 백엔드 호출이나 DB 저장, `X-Gemini-Api-Key` 헤더 전송을 수행하지 않습니다.
 */
export const useByokMcpMockStore = create<ByokMcpMockState>((set) => ({
  mcp: {
    active: false,
    read: true,
    write: false,
    captureCategory: "아이디어",
    maskedKey: null,
    revealedKey: null,
  },
  byok: {
    apiKey: "",
    verified: false,
    testing: false,
    model: "gemini-2.5-flash",
    saved: false,
  },

  updateMcp: (updater) =>
    set((state) => ({
      mcp: typeof updater === "function" ? updater(state.mcp) : updater,
    })),

  updateByok: (updater) =>
    set((state) => ({
      byok: typeof updater === "function" ? updater(state.byok) : updater,
    })),

  issueMcpKey: () => {
    const rawKey = generateMockMcpKey();
    set((state) => ({
      mcp: {
        ...state.mcp,
        active: true,
        maskedKey: `idm_live_••••••••${rawKey.slice(-4)}`,
        revealedKey: rawKey,
      },
    }));
  },

  revokeMcpKey: () =>
    set((state) => ({
      mcp: {
        ...state.mcp,
        active: false,
        maskedKey: null,
        revealedKey: null,
      },
    })),

  testByokConnection: (onDone) => {
    set((state) => {
      if (!state.byok.apiKey.trim()) return state;
      return { byok: { ...state.byok, testing: true } };
    });
    window.setTimeout(() => {
      set((state) => ({
        byok: { ...state.byok, testing: false, verified: true },
      }));
      onDone?.();
    }, 600);
  },

  restoreDefaultByok: () =>
    set({
      byok: {
        apiKey: "",
        verified: false,
        testing: false,
        model: "gemini-2.5-flash",
        saved: false,
      },
    }),
}));
