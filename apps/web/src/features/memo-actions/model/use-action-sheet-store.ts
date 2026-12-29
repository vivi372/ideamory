import { create } from "zustand";

export interface ActionSheetTarget {
  memoId: string;
  initialTab: "actions" | "category";
}

interface ActionSheetStoreState {
  target: ActionSheetTarget | null;
  openSheet: (target: ActionSheetTarget) => void;
  closeSheet: () => void;
}

/**
 * 롱프레스 통합 액션 바텀시트(작성 일시 · 수정 · 복사 · 카테고리 변경 · 삭제)의
 * 열림 상태와 초기 탭을 관리하는 Zustand 스토어입니다.
 */
export const useActionSheetStore = create<ActionSheetStoreState>((set) => ({
  target: null,
  openSheet: (target) => set({ target }),
  closeSheet: () => set({ target: null }),
}));
