import { create } from "zustand";
import { useMockDbStore } from "@/shared/api/mock";
import {
  buildMockAiBriefing,
  type MockAiBriefing,
} from "../api/mock-search.api";

interface MockSearchStoreState {
  executedQuery: string;
  aiLoading: boolean;
  aiBriefing: MockAiBriefing | null;
  executeSearch: (query: string) => void;
  executeAiQuery: (query: string) => void;
  clearSearchResults: () => void;
}

/**
 * 명시적 하이브리드 검색 질의어와 단일 AI 브리핑 교체(Single-Briefing Replace)
 * 상태를 관리하는 Zustand 스토어입니다.
 */
export const useMockSearchStore = create<MockSearchStoreState>((set) => ({
  executedQuery: "",
  aiLoading: false,
  aiBriefing: null,

  executeSearch: (query) =>
    set({
      executedQuery: query.trim(),
    }),

  executeAiQuery: (query) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    set({ aiLoading: true });
    window.setTimeout(() => {
      const activeMemos = useMockDbStore
        .getState()
        .memos.filter((m) => m.deletedAt === null);
      const briefing = buildMockAiBriefing(trimmed, activeMemos);
      set({
        aiBriefing: briefing,
        aiLoading: false,
      });
    }, 850);
  },

  clearSearchResults: () =>
    set({
      executedQuery: "",
      aiLoading: false,
      aiBriefing: null,
    }),
}));
