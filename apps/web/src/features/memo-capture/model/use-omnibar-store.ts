import { create } from "zustand";

/**
 * 하단 썸존 플로팅 옴니바의 3가지 모드입니다.
 */
export type OmnibarMode = "memo" | "search" | "ai";

export interface OmnibarStoreState {
  mode: OmnibarMode;
  drafts: Record<OmnibarMode, string>;
  editingMemoId: string | null;
  editDraft: string;
  clipboardUrl: string | null;
  setMode: (mode: OmnibarMode) => void;
  setDraft: (mode: OmnibarMode, value: string) => void;
  setClipboardUrl: (url: string | null) => void;
  startEdit: (memoId: string, content: string) => void;
  setEditDraft: (value: string) => void;
  cancelEdit: () => void;
  pasteClipboardUrl: () => void;
  dismissClipboardUrl: () => void;
  resetOmnibar: () => void;
}

/**
 * 하단 썸존 3모드(`memo` · `search` · `ai`) 플로팅 옴니바의 독립 초안,
 * 수정 모드 타깃 및 클립보드 URL 칩 상태를 관리하는 Zustand 스토어입니다.
 */
export const useOmnibarStore = create<OmnibarStoreState>((set) => ({
  mode: "memo",
  drafts: {
    memo: "",
    search: "",
    ai: "",
  },
  editingMemoId: null,
  editDraft: "",
  clipboardUrl: null,

  setMode: (mode) =>
    set((state) => ({
      mode,
      editingMemoId: state.editingMemoId ? null : state.editingMemoId,
      editDraft: state.editingMemoId ? "" : state.editDraft,
    })),

  setDraft: (mode, value) =>
    set((state) => ({
      drafts: { ...state.drafts, [mode]: value },
    })),

  setClipboardUrl: (clipboardUrl) => set({ clipboardUrl }),

  startEdit: (memoId, content) =>
    set({
      editingMemoId: memoId,
      editDraft: content,
    }),

  setEditDraft: (editDraft) => set({ editDraft }),

  cancelEdit: () =>
    set({
      editingMemoId: null,
      editDraft: "",
    }),

  pasteClipboardUrl: () =>
    set((state) => {
      if (!state.clipboardUrl) return state;
      const prev = state.drafts.memo;
      return {
        drafts: {
          ...state.drafts,
          memo: prev ? `${prev} ${state.clipboardUrl}` : state.clipboardUrl,
        },
        clipboardUrl: null,
      };
    }),

  dismissClipboardUrl: () => set({ clipboardUrl: null }),

  resetOmnibar: () =>
    set({
      mode: "memo",
      drafts: { memo: "", search: "", ai: "" },
      editingMemoId: null,
      editDraft: "",
    }),
}));
