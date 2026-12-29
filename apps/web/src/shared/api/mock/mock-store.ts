import { create } from "zustand";
import {
  INITIAL_MOCK_EDGES,
  INITIAL_MOCK_MEMOS,
  type MockMemoRecord,
  type MockRelationEdge,
} from "./seed-data";

export type MockAuthProvider = "guest" | "kakao" | "google" | "github";

export interface MockDbState {
  memos: MockMemoRecord[];
  edges: MockRelationEdge[];
  authProvider: MockAuthProvider;
  mergeDismissed: boolean;
  setMemos: (
    updater:
      | MockMemoRecord[]
      | ((prev: MockMemoRecord[]) => MockMemoRecord[]),
  ) => void;
  setEdges: (
    updater:
      | MockRelationEdge[]
      | ((prev: MockRelationEdge[]) => MockRelationEdge[]),
  ) => void;
  setAuthProvider: (provider: MockAuthProvider) => void;
  setMergeDismissed: (dismissed: boolean) => void;
  resetAll: () => void;
}

/**
 * 1단계 Mock 단독 실행 환경의 인메모리 데이터 저장소입니다.
 * UI 컴포넌트에서 직접 접근하지 않고, 반드시 `features/<feature>/api/` 어댑터를 통해 호출합니다.
 */
export const useMockDbStore = create<MockDbState>((set) => ({
  memos: INITIAL_MOCK_MEMOS,
  edges: INITIAL_MOCK_EDGES,
  authProvider: "guest",
  mergeDismissed: false,

  setMemos: (updater) =>
    set((state) => ({
      memos: typeof updater === "function" ? updater(state.memos) : updater,
    })),

  setEdges: (updater) =>
    set((state) => ({
      edges: typeof updater === "function" ? updater(state.edges) : updater,
    })),

  setAuthProvider: (authProvider) => set({ authProvider }),

  setMergeDismissed: (mergeDismissed) => set({ mergeDismissed }),

  resetAll: () =>
    set({
      memos: INITIAL_MOCK_MEMOS,
      edges: INITIAL_MOCK_EDGES,
      authProvider: "guest",
      mergeDismissed: false,
    }),
}));
