"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  MemoResponseDto,
  MergeSuggestionResponseDto,
} from "@ideamory/api-spec";
import { fetchMemosApi } from "@/entities/memo";
import {
  AuthLinkSheet,
  LegalOverlayView,
  SocialLinkOverlay,
  useAuthDrawer,
  useGuestBootstrap,
  useMockDrawerSwipe,
} from "@/features/auth-drawer";
import {
  fetchMergeSuggestionsListApi,
  useMergeCategory,
} from "@/features/category-merge";
import { useAssignCategory } from "@/features/category-picker";
import {
  MemoActionSheet,
  useActionSheetStore,
} from "@/features/memo-actions";
import {
  useCreateMemo,
  useOmnibarStore,
  type OmnibarMode,
} from "@/features/memo-capture";
import { useUpdateMemo } from "@/features/memo-edit";
import { useAiSearch, useHybridSearch } from "@/features/memo-search";
import { useRestoreMemo, useSoftDeleteMemo } from "@/features/memo-trash";
import { queryKeys } from "@/shared/api";
import { STORAGE_KEYS } from "@/shared/config/storage-keys";
import { useFeedbackStore } from "@/shared/lib/feedback/use-feedback";
import {
  TAURI_CLIPBOARD_URL_EVENT,
  TAURI_FOCUS_OMNIBAR_EVENT,
  isTauri,
  resizeTauriForViewMode,
  useAndroidShareTarget,
} from "@/shared/lib/native-bridge";
import { triggerMechanicalTick } from "@/shared/lib/sound-tick";
import { readClientStorage, writeClientStorage } from "@/shared/lib/storage";
import { generateUuidV7 } from "@/shared/lib/uuid-v7";
import { useAiModeStore } from "@/shared/model/ai-mode-store";
import { useViewStore } from "@/shared/model/view-store";
import { PaperLoadingOverlay } from "@/shared/ui/paper-loading-overlay";
import { EditorialKnowledgeGraphView } from "@/widgets/knowledge-graph";
import {
  FeedWorkspaceView,
  useTimelineMemos,
} from "@/widgets/memo-timeline";
import {
  NavigationDrawerContent,
  type FlyingChipState,
} from "@/widgets/navigation-drawer";
import { SettingsView } from "@/widgets/settings-view";
import { SlimHeader, type ActiveSubScreen } from "@/widgets/slim-header";
import { ConditionalSplash } from "@/widgets/splash-screen";
import { ThumbOmnibar } from "@/widgets/thumb-omnibar";
import { TrashView } from "@/widgets/trash-view";

/**
 * Ideamory 메인 피드·지식망·서브스크린 Composition Root 페이지입니다.
 * 2단계 실연동으로 모든 데이터 조회/변경은 TanStack Query v5 + `/api/v1/*` REST API 및
 * 안드로이드 네이티브 브릿지(Share Intent, 뒤로가기 스택)와 연동됩니다.
 */
export default function HomePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isBootstrapped } = useGuestBootstrap();
  const showFeedbackToast = useFeedbackStore((s) => s.showToast);

  // Auth, Categories & Merge Suggestions (Real API)
  const {
    socialProvider,
    isGuest,
    categories,
    totalMemoCount,
    handleResetGuestData,
    handleDeleteAccount,
    handleSocialLogin,
    isLinkingSocial,
    isResettingGuest,
    isDeletingAccount,
  } = useAuthDrawer();

  const mergeSuggestionsQuery = useQuery({
    queryKey: queryKeys.categories.mergeSuggestions(),
    queryFn: fetchMergeSuggestionsListApi,
    enabled: isBootstrapped,
  });
  const mergeSuggestions = mergeSuggestionsQuery.data ?? [];

  // Global View & Omnibar Stores
  const selectedCategoryId = useViewStore((s) => s.selectedCategoryId);
  const setSelectedCategory = useViewStore((s) => s.setSelectedCategory);
  const setViewStoreMode = useViewStore((s) => s.setViewMode);
  const setSearchQuery = useViewStore((s) => s.setSearchQuery);
  const clearSearch = useViewStore((s) => s.clearSearch);

  const omnibarMode = useOmnibarStore((s) => s.mode);
  const drafts = useOmnibarStore((s) => s.drafts);
  const editingMemoId = useOmnibarStore((s) => s.editingMemoId);
  const editDraft = useOmnibarStore((s) => s.editDraft);
  const clipboardUrl = useOmnibarStore((s) => s.clipboardUrl);
  const setOmnibarMode = useOmnibarStore((s) => s.setMode);
  const setDraft = useOmnibarStore((s) => s.setDraft);
  const setClipboardUrl = useOmnibarStore((s) => s.setClipboardUrl);
  const startEdit = useOmnibarStore((s) => s.startEdit);
  const setEditDraft = useOmnibarStore((s) => s.setEditDraft);
  const cancelEdit = useOmnibarStore((s) => s.cancelEdit);
  const pasteClipboardUrl = useOmnibarStore((s) => s.pasteClipboardUrl);
  const dismissClipboardUrl = useOmnibarStore((s) => s.dismissClipboardUrl);

  const actionSheetState = useActionSheetStore((s) => s.target);
  const openActionSheet = useActionSheetStore((s) => s.openSheet);
  const closeActionSheet = useActionSheetStore((s) => s.closeSheet);

  // AI Search & Hybrid Search (Real API)
  const isAiSearching = useAiModeStore((s) => s.isSearching);
  const aiBriefing = useAiModeStore((s) => s.briefingResult);
  const activeAiQuery = useAiModeStore((s) => s.activeQuery);
  const setAiModeFlag = useAiModeStore((s) => s.setAiMode);
  const resetAiSearch = useAiModeStore((s) => s.resetAiSearch);
  const { askAi, cancelAiSearch } = useAiSearch();
  const hybridSearch = useHybridSearch({ enabled: isBootstrapped });

  // Mutations (Optimistic UI)
  const createMemoMutation = useCreateMemo();
  const updateMemoMutation = useUpdateMemo();
  const softDeleteMutation = useSoftDeleteMemo();
  const restoreMemoMutation = useRestoreMemo();
  const assignCategoryMutation = useAssignCategory();
  const { mergeCategories, dismissSuggestion } = useMergeCategory();

  // Responsive Viewport & Navigation State
  const [isMobileView, setIsMobileView] = useState<boolean>(true);
  const [displayMode, setDisplayMode] = useState<"feed" | "graph">("feed");
  const [graphThreshold, setGraphThreshold] = useState<number>(0.75);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const [subScreen, setSubScreen] = useState<ActiveSubScreen>(null);
  const [paperLoadingLabel, setPaperLoadingLabel] = useState<string | null>(
    null,
  );

  // Category Merge Animation States (되돌리기 UI 없음)
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [flyingChip, setFlyingChip] = useState<FlyingChipState | null>(null);
  const [poppedCategoryId, setPoppedCategoryId] = useState<string | null>(null);
  const [rollingCategoryId, setRollingCategoryId] = useState<string | null>(
    null,
  );

  // Feed Interactions & Related Jump Focus
  const [expandedRelatedIds, setExpandedRelatedIds] = useState<
    Record<string, boolean>
  >({});
  const [focusedFeedMemoId, setFocusedFeedMemoId] = useState<string | null>(
    null,
  );
  const memoRowRefs = useRef<Record<string, HTMLElement | null>>({});
  const focusTimerRef = useRef<number | null>(null);

  // Knowledge Graph Focus
  const [graphFocusedId, setGraphFocusedId] = useState<string | null>(null);

  // Modals
  const [showAuthLinkSheet, setShowAuthLinkSheet] = useState<boolean>(false);

  const omnibarInputRef = useRef<HTMLTextAreaElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const appFrameRef = useRef<HTMLDivElement | null>(null);
  const drawerCloseTimerRef = useRef<number | null>(null);
  const lastBackPressRef = useRef<number>(0);

  const showToast = useCallback(
    (msg: string) => {
      showFeedbackToast("info", msg, 2800);
    },
    [showFeedbackToast],
  );

  // Timeline & Trash Queries (Real API)
  const timelineQuery = useTimelineMemos({ enabled: isBootstrapped });
  const trashQuery = useQuery({
    queryKey: queryKeys.memos.trash(),
    queryFn: () => fetchMemosApi({ deleted: true }),
    enabled: isBootstrapped,
  });

  const displayedMemos = useMemo(
    () => (timelineQuery.data ?? []).filter((m) => !m.deletedAt),
    [timelineQuery.data],
  );
  const trashedMemos = useMemo(
    () => trashQuery.data ?? [],
    [trashQuery.data],
  );

  // Android Share Intent 수신 시 하단 옴니바(메모 모드)에 0ms 자동 주입
  useAndroidShareTarget(
    useCallback(
      (sharedText: string) => {
        setSubScreen(null);
        setOmnibarMode("memo");
        setDraft("memo", sharedText);
        window.setTimeout(() => omnibarInputRef.current?.focus(), 40);
      },
      [setOmnibarMode, setDraft],
    ),
  );

  // Client-only hydration for localStorage & responsive viewport
  useEffect(() => {
    const storedView = readClientStorage<"feed" | "graph">(
      STORAGE_KEYS.VIEW_MODE,
      "feed",
    );
    const storedThreshold = readClientStorage<number>(
      STORAGE_KEYS.GRAPH_THRESHOLD,
      0.75,
    );
    setDisplayMode(storedView);
    setGraphThreshold(storedThreshold);
    setIsMobileView(window.innerWidth < 768);
    setHydrated(true);

    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (drawerCloseTimerRef.current) {
        window.clearTimeout(drawerCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeClientStorage(STORAGE_KEYS.VIEW_MODE, displayMode);
  }, [displayMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeClientStorage(STORAGE_KEYS.GRAPH_THRESHOLD, graphThreshold);
  }, [graphThreshold, hydrated]);

  // Clipboard URL detector on window focus (메모 모드 & 비수정 상태)
  useEffect(() => {
    const checkClipboard = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard?.readText ||
        omnibarMode !== "memo" ||
        Boolean(editingMemoId)
      ) {
        return;
      }
      try {
        const text = (await navigator.clipboard.readText()).trim();
        if (/^https?:\/\/[^\s]+$/i.test(text)) {
          setClipboardUrl(text);
        }
      } catch {
        // 권한 미허용 시 무시
      }
    };
    window.addEventListener("focus", checkClipboard);
    return () => window.removeEventListener("focus", checkClipboard);
  }, [omnibarMode, editingMemoId, setClipboardUrl]);

  // Tauri 데스크톱 위젯: 지식망 자동 리사이징(760×560 ↔ 직전 세로 크기), 옴니바 자동 포커스 및 OS 클립보드 URL 감지
  useEffect(() => {
    if (!hydrated || !isTauri()) return;
    void resizeTauriForViewMode(displayMode === "graph" && subScreen === null);
  }, [displayMode, subScreen, hydrated]);

  useEffect(() => {
    if (!isTauri()) return;
    const handleFocusOmnibar = () => {
      window.setTimeout(() => {
        omnibarInputRef.current?.focus();
      }, 40);
    };
    const handleDesktopClipboardUrl = (event: Event) => {
      if (omnibarMode !== "memo" || Boolean(editingMemoId)) return;
      const url = (event as CustomEvent<string>).detail?.trim();
      if (url && /^https?:\/\/[^\s]+$/i.test(url)) {
        setClipboardUrl(url);
      }
    };
    window.addEventListener(TAURI_FOCUS_OMNIBAR_EVENT, handleFocusOmnibar);
    window.addEventListener(
      TAURI_CLIPBOARD_URL_EVENT,
      handleDesktopClipboardUrl
    );
    return () => {
      window.removeEventListener(TAURI_FOCUS_OMNIBAR_EVENT, handleFocusOmnibar);
      window.removeEventListener(
        TAURI_CLIPBOARD_URL_EVENT,
        handleDesktopClipboardUrl
      );
    };
  }, [omnibarMode, editingMemoId, setClipboardUrl]);

  // Drawer Swipe Hook
  const {
    drawerProgress,
    drawerProgressRef,
    isDrawerDragging,
    openDrawer,
    closeDrawer,
    updateDrawerProgress,
    handleWorkspacePointerDown,
  } = useMockDrawerSwipe({
    enabled: isMobileView,
    blocked:
      Boolean(actionSheetState) ||
      Boolean(paperLoadingLabel) ||
      showAuthLinkSheet,
    isGraphMode: displayMode === "graph" && subScreen === null,
    appFrameRef,
  });

  // Reset selected category if it disappeared
  useEffect(() => {
    if (
      selectedCategoryId &&
      categories.length > 0 &&
      !categories.some(
        (c) => c.id === selectedCategoryId && (c.memoCount ?? 0) > 0,
      )
    ) {
      setSelectedCategory(null);
    }
  }, [categories, selectedCategoryId, setSelectedCategory]);

  const selectedCategoryName = useMemo(() => {
    if (!selectedCategoryId) return null;
    return (
      categories.find((c) => c.id === selectedCategoryId)?.name ?? null
    );
  }, [categories, selectedCategoryId]);

  const currentInputValue = editingMemoId ? editDraft : drafts[omnibarMode];
  const actionSheetMemo = useMemo(() => {
    if (!actionSheetState) return null;
    return (
      displayedMemos.find((m) => m.id === actionSheetState.memoId) ??
      trashedMemos.find((m) => m.id === actionSheetState.memoId) ??
      null
    );
  }, [actionSheetState, displayedMemos, trashedMemos]);

  // Android Back Stack & Keyboard Shortcuts
  const handleAndroidBack = useCallback(() => {
    if (subScreen === "terms" || subScreen === "privacy") {
      setSubScreen("settings");
      return;
    }
    if (showAuthLinkSheet) {
      setShowAuthLinkSheet(false);
      return;
    }
    if (actionSheetState) {
      closeActionSheet();
      return;
    }
    if (isMobileView && drawerProgressRef.current > 0) {
      updateDrawerProgress(0);
      return;
    }
    if (subScreen === "settings" || subScreen === "trash") {
      setSubScreen(null);
      setViewStoreMode(selectedCategoryId ? "CATEGORY" : "ALL");
      return;
    }
    if (editingMemoId) {
      cancelEdit();
      return;
    }
    if (subScreen === "search" || subScreen === "ai") {
      if (subScreen === "ai") {
        cancelAiSearch();
        resetAiSearch();
      } else {
        clearSearch();
      }
      setSubScreen(null);
      setOmnibarMode("memo");
      return;
    }
    if (displayMode === "graph" && graphFocusedId) {
      setGraphFocusedId(null);
      return;
    }

    const now = Date.now();
    if (now - lastBackPressRef.current < 2000) {
      lastBackPressRef.current = 0;
      showToast("한 번 더 누르면 앱이 종료됩니다.");
    } else {
      lastBackPressRef.current = now;
      showToast("한 번 더 누르면 앱이 종료됩니다.");
    }
  }, [
    subScreen,
    showAuthLinkSheet,
    actionSheetState,
    closeActionSheet,
    isMobileView,
    drawerProgressRef,
    updateDrawerProgress,
    setViewStoreMode,
    selectedCategoryId,
    editingMemoId,
    cancelEdit,
    cancelAiSearch,
    resetAiSearch,
    clearSearch,
    setOmnibarMode,
    displayMode,
    graphFocusedId,
    showToast,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleAndroidBack();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (displayMode === "graph" && subScreen === null) {
          omnibarInputRef.current?.focus();
          return;
        }
        setOmnibarMode("search");
        omnibarInputRef.current?.focus();
        return;
      }
      if (e.altKey && (e.key === "1" || e.key === "2" || e.key === "3")) {
        e.preventDefault();
        if (displayMode === "graph" && subScreen === null) {
          omnibarInputRef.current?.focus();
          return;
        }
        const next: OmnibarMode =
          e.key === "1" ? "memo" : e.key === "2" ? "search" : "ai";
        setOmnibarMode(next);
        triggerMechanicalTick(audioCtxRef);
        omnibarInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleAndroidBack, displayMode, subScreen, setOmnibarMode]);

  // View Switch Handlers
  const switchToGraphMode = () => {
    closeDrawer();
    setSubScreen(null);
    setOmnibarMode("memo");
    setGraphFocusedId(null);
    setPaperLoadingLabel("메모 연결망 그리는 중...");
    window.setTimeout(() => {
      setDisplayMode("graph");
      setPaperLoadingLabel(null);
    }, 320);
  };

  const switchToFeedMode = () => {
    closeDrawer();
    setSubScreen(null);
    setDisplayMode("feed");
  };

  const handleConfirmGuestReset = async () => {
    await handleResetGuestData();
    setSelectedCategory(null);
    cancelEdit();
    setGraphFocusedId(null);
    setSubScreen(null);
    setDisplayMode("feed");
  };

  const handleStartOmnibarEdit = (memo: MemoResponseDto) => {
    startEdit(memo.id, memo.content);
    closeActionSheet();
    if (subScreen === "trash" || subScreen === "settings") {
      setSubScreen(null);
    }
    window.setTimeout(() => {
      const el = omnibarInputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 40);
  };

  const handleJumpToMemoInFeed = (memoId: string) => {
    setSelectedCategory(null);
    setSubScreen(null);
    setDisplayMode("feed");
    setFocusedFeedMemoId(memoId);

    if (focusTimerRef.current) window.clearTimeout(focusTimerRef.current);
    window.setTimeout(() => {
      const targetEl = memoRowRefs.current[memoId];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);
    focusTimerRef.current = window.setTimeout(() => {
      setFocusedFeedMemoId(null);
    }, 1700);
  };

  const handleOmnibarSubmit = () => {
    const trimmed = currentInputValue.trim();
    if (!trimmed) return;

    if (editingMemoId) {
      updateMemoMutation.mutate({ id: editingMemoId, content: trimmed });
      cancelEdit();
      showToast("메모가 수정되었습니다.");
      return;
    }

    const effectiveMode: OmnibarMode =
      displayMode === "graph" && subScreen === null ? "memo" : omnibarMode;

    if (effectiveMode === "memo") {
      const hasCategoryDirective = /^@[^\s]+\s+/.test(trimmed);
      const rawContent =
        !hasCategoryDirective && selectedCategoryName
          ? `@${selectedCategoryName} ${trimmed}`
          : trimmed;

      createMemoMutation.mutate({
        id: generateUuidV7(),
        rawContent,
      });
      setDraft("memo", "");
      if (subScreen !== null) setSubScreen(null);
      return;
    }

    if (effectiveMode === "search") {
      setSearchQuery(trimmed);
      setSubScreen("search");
      return;
    }

    if (effectiveMode === "ai") {
      setDraft("ai", "");
      omnibarInputRef.current?.blur();
      setAiModeFlag(true);
      setSubScreen("ai");
      askAi(trimmed);
    }
  };

  const handleRunCategoryMerge = (
    suggestion: MergeSuggestionResponseDto,
    sourceEl: HTMLElement | null,
    targetEl: HTMLElement | null,
    containerEl: HTMLElement | null,
  ) => {
    if (isMerging || suggestion.sourceCategoryId === suggestion.targetCategoryId) {
      return;
    }
    setIsMerging(true);

    const sourceCount =
      categories.find((c) => c.id === suggestion.sourceCategoryId)?.memoCount ??
      0;
    const targetCount =
      categories.find((c) => c.id === suggestion.targetCategoryId)?.memoCount ??
      0;
    const targetSelected =
      selectedCategoryId === suggestion.targetCategoryId && subScreen === null;

    if (sourceEl && targetEl && containerEl) {
      const cRect = containerEl.getBoundingClientRect();
      const sRect = sourceEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();

      setFlyingChip({
        sourceId: suggestion.sourceCategoryId,
        targetId: suggestion.targetCategoryId,
        label: suggestion.sourceCategoryName,
        count: sourceCount,
        targetLabel: suggestion.targetCategoryName,
        targetCount,
        targetSelected,
        fromX: sRect.left - cRect.left,
        fromY: sRect.top - cRect.top,
        fromW: sRect.width,
        fromH: sRect.height,
        toX: tRect.left - cRect.left,
        toY: tRect.top - cRect.top,
        toW: tRect.width,
        toH: tRect.height,
        active: false,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlyingChip((prev) => (prev ? { ...prev, active: true } : null));
        });
      });
    }

    window.setTimeout(() => {
      setFlyingChip(null);
      mergeCategories({
        suggestionId: suggestion.id,
        sourceCategoryId: suggestion.sourceCategoryId,
        targetCategoryId: suggestion.targetCategoryId,
        targetCategoryName: suggestion.targetCategoryName,
      });
      setPoppedCategoryId(suggestion.targetCategoryId);
      setRollingCategoryId(suggestion.targetCategoryId);
      triggerMechanicalTick(audioCtxRef);
      setIsMerging(false);

      window.setTimeout(() => {
        setPoppedCategoryId(null);
        setRollingCategoryId(null);
      }, 650);
    }, 900);
  };

  const handleOpenLink = (url: string) => {
    if (url.startsWith("/")) {
      router.push(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const authOverlayProps = isLinkingSocial
    ? {
        open: true,
        title: "소셜 계정 연동 중...",
        description:
          "메모 데이터를 안전하게 이관하고 있습니다.\n잠시만 기다려 주세요.",
      }
    : isDeletingAccount
      ? {
          open: true,
          title: "회원탈퇴 처리 중...",
          description:
            "계정 및 모든 메모 데이터를 영구 삭제하고 있습니다.\n잠시만 기다려 주세요.",
        }
      : isResettingGuest
        ? {
            open: true,
            title: "게스트 데이터 초기화 중...",
            description:
              "기존 메모를 정리하고 새 시작 화면을 준비하고 있습니다.",
          }
        : { open: false };

  const showOmnibar =
    subScreen === null || subScreen === "search" || subScreen === "ai";
  const isSkeletonLoading = !isBootstrapped || timelineQuery.isLoading;

  return (
    <div className="h-[var(--app-viewport-height,100dvh)] w-full bg-[#F7F3EC] overflow-hidden">
      <ConditionalSplash />
      <SocialLinkOverlay {...authOverlayProps} />

      {/* Hidden SVG Gooey / Metaball Filter for Liquid Droplet Category Merge */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute pointer-events-none"
      >
        <defs>
          <filter
            id="ideamory-gooey"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* App Root Frame */}
      <div
        ref={appFrameRef}
        onPointerDown={handleWorkspacePointerDown}
        style={isMobileView ? { touchAction: "pan-y" } : undefined}
        className={`ideamory-root relative bg-[#F7F3EC] text-[#2E2620] flex overflow-hidden w-full h-full ${
          isDrawerDragging ? "select-none" : ""
        }`}
      >
        {/* Desktop Persistent 276px Side Rail */}
        {!isMobileView && (
          <aside className="w-[276px] shrink-0 h-full bg-[#F3EEE6] z-20 border-r border-[#2E2620]/[0.07]">
            <NavigationDrawerContent
              isMobile={false}
              onClose={closeDrawer}
              viewMode={displayMode}
              subScreen={subScreen}
              categories={categories}
              totalActiveCount={totalMemoCount}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={(catId) => {
                setSelectedCategory(catId);
                if (subScreen !== null) setSubScreen(null);
              }}
              mergeSuggestions={mergeSuggestions}
              isMerging={isMerging}
              flyingChip={flyingChip}
              poppedCategoryId={poppedCategoryId}
              rollingCategoryId={rollingCategoryId}
              onRunMerge={handleRunCategoryMerge}
              onDismissMerge={(id) => dismissSuggestion(id)}
              onOpenGraph={switchToGraphMode}
              onOpenFeed={switchToFeedMode}
              onOpenAuthSheet={() => setShowAuthLinkSheet(true)}
              onOpenTrash={() => {
                setViewStoreMode("TRASH");
                setSubScreen("trash");
              }}
              onOpenSettings={() => setSubScreen("settings")}
              trashCount={trashedMemos.length}
              isGuest={isGuest}
              authProvider={socialProvider}
            />
          </aside>
        )}

        {/* Main Workspace */}
        <div
          style={
            isMobileView
              ? {
                  transform: `translateX(${drawerProgress * 44}px) scale(${
                    1 - drawerProgress * 0.035
                  })`,
                  transition: isDrawerDragging
                    ? "none"
                    : drawerProgress === 0
                      ? "transform 640ms cubic-bezier(0.32, 0.72, 0, 1)"
                      : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                }
              : undefined
          }
          className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#F7F3EC]"
        >
          <SlimHeader
            isMobileView={isMobileView}
            viewMode={displayMode}
            subScreen={subScreen}
            selectedCategoryName={selectedCategoryName}
            displayedCount={displayedMemos.length}
            trashedCount={trashedMemos.length}
            hasMergeSuggestion={mergeSuggestions.length > 0}
            graphThreshold={graphThreshold}
            onOpenDrawer={openDrawer}
            onClearCategory={() => setSelectedCategory(null)}
            onChangeThreshold={setGraphThreshold}
            onBackSubScreen={() => {
              if (subScreen === "terms" || subScreen === "privacy") {
                setSubScreen("settings");
              } else if (subScreen === "ai") {
                cancelAiSearch();
                resetAiSearch();
                setSubScreen(null);
                setOmnibarMode("memo");
              } else if (subScreen === "search") {
                clearSearch();
                setSubScreen(null);
                setOmnibarMode("memo");
              } else {
                setViewStoreMode(selectedCategoryId ? "CATEGORY" : "ALL");
                setSubScreen(null);
              }
            }}
          />

          {/* Main Content Area */}
          {subScreen === "settings" ? (
            <SettingsView
              isBootstrapped={isBootstrapped}
              isGuest={isGuest}
              authProvider={socialProvider}
              onOpenAuthSheet={() => setShowAuthLinkSheet(true)}
              onRequestGuestReset={() => void handleConfirmGuestReset()}
              onRequestDeleteAccount={() => void handleDeleteAccount()}
              onOpenTerms={() => setSubScreen("terms")}
              onOpenPrivacy={() => setSubScreen("privacy")}
              onNavigateGuide={() => router.push("/guide")}
              showToast={showToast}
            />
          ) : subScreen === "terms" || subScreen === "privacy" ? (
            <LegalOverlayView type={subScreen} />
          ) : subScreen === "trash" ? (
            <TrashView
              trashedMemos={trashedMemos}
              isLoading={trashQuery.isLoading}
              onRestore={(id) => restoreMemoMutation.mutate(id)}
            />
          ) : subScreen === null && displayMode === "graph" ? (
            <EditorialKnowledgeGraphView
              isMobileView={isMobileView}
              enabled={isBootstrapped}
              threshold={graphThreshold}
              categoryId={selectedCategoryId}
              focusedId={graphFocusedId}
              hasOmnibarPill={Boolean(editingMemoId) || Boolean(clipboardUrl)}
              onFocusNode={(memoId) => setGraphFocusedId(memoId)}
              onClearFocus={() => setGraphFocusedId(null)}
              onEditMemo={handleStartOmnibarEdit}
              onOpenActions={(memoId) =>
                openActionSheet({ memoId, initialTab: "actions" })
              }
            />
          ) : (
            <FeedWorkspaceView
              isMobileView={isMobileView}
              subScreen={subScreen}
              isSkeletonLoading={isSkeletonLoading}
              isSearchLoading={hybridSearch.isLoading}
              aiLoading={isAiSearching}
              aiQuery={activeAiQuery}
              aiBriefing={aiBriefing}
              executedSearchQuery={hybridSearch.searchQuery}
              searchResults={hybridSearch.data ?? []}
              displayedMemos={displayedMemos}
              expandedRelatedIds={expandedRelatedIds}
              editingMemoId={editingMemoId}
              focusedFeedMemoId={focusedFeedMemoId}
              memoRowRefs={memoRowRefs}
              onToggleRelated={(memoId) =>
                setExpandedRelatedIds((prev) => ({
                  ...prev,
                  [memoId]: !prev[memoId],
                }))
              }
              onDoubleTapEdit={handleStartOmnibarEdit}
              onLongPress={(memoId) =>
                openActionSheet({ memoId, initialTab: "actions" })
              }
              onJumpToMemo={handleJumpToMemoInFeed}
              onRefresh={async () => {
                await Promise.all([
                  queryClient.invalidateQueries({ queryKey: queryKeys.memos.all }),
                  queryClient.invalidateQueries({
                    queryKey: queryKeys.categories.all,
                  }),
                ]);
              }}
              onOpenLink={handleOpenLink}
            />
          )}

          {/* FLOATING 3-CARD DRUM-ROLLING OMNIBAR */}
          {showOmnibar && (
            <ThumbOmnibar
              inputRef={omnibarInputRef}
              audioCtxRef={audioCtxRef}
              mode={omnibarMode}
              memoOnly={displayMode === "graph" && subScreen === null}
              onModeChange={(nextMode) => setOmnibarMode(nextMode)}
              value={currentInputValue}
              drafts={drafts}
              onChange={(val) => {
                if (editingMemoId) setEditDraft(val);
                else setDraft(omnibarMode, val);
              }}
              onSubmit={handleOmnibarSubmit}
              isEditing={Boolean(editingMemoId)}
              onCancelEdit={cancelEdit}
              clipboardUrl={
                omnibarMode === "memo" && !editingMemoId ? clipboardUrl : null
              }
              onPasteClipboard={pasteClipboardUrl}
              onDismissClipboard={dismissClipboardUrl}
            />
          )}
        </div>

        {/* MOBILE 100% FULL-SCREEN SWIPE DRAWER OVERLAY */}
        {isMobileView && (
          <>
            <div
              onClick={closeDrawer}
              style={{
                opacity: drawerProgress,
                transition: isDrawerDragging
                  ? "none"
                  : drawerProgress === 0
                    ? "opacity 600ms cubic-bezier(0.32, 0.72, 0, 1)"
                    : "opacity 480ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`absolute inset-0 z-40 bg-[#2E2620]/30 ${
                drawerProgress > 0 || isDrawerDragging
                  ? "pointer-events-auto"
                  : "pointer-events-none"
              }`}
            />
            <div
              aria-hidden={drawerProgress === 0 && !isDrawerDragging}
              style={{
                transform: `translateX(${(drawerProgress - 1) * 100}%)`,
                transition: isDrawerDragging
                  ? "none"
                  : drawerProgress === 0
                    ? "transform 640ms cubic-bezier(0.32, 0.72, 0, 1)"
                    : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                boxShadow:
                  drawerProgress > 0.01 && drawerProgress < 0.99
                    ? "14px 0 36px rgba(46, 38, 32, 0.24), 2px 0 0 #2E2620"
                    : "none",
              }}
              className={`absolute inset-0 w-full z-50 bg-[#F7F3EC] flex flex-col ${
                drawerProgress > 0 || isDrawerDragging
                  ? "pointer-events-auto"
                  : "pointer-events-none"
              }`}
            >
              <NavigationDrawerContent
                isMobile={true}
                onClose={closeDrawer}
                viewMode={displayMode}
                subScreen={subScreen}
                categories={categories}
                totalActiveCount={totalMemoCount}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={(catId) => {
                  setSelectedCategory(catId);
                  if (subScreen !== null) setSubScreen(null);
                  if (drawerCloseTimerRef.current) {
                    window.clearTimeout(drawerCloseTimerRef.current);
                  }
                  drawerCloseTimerRef.current = window.setTimeout(() => {
                    closeDrawer();
                  }, 260);
                }}
                mergeSuggestions={mergeSuggestions}
                isMerging={isMerging}
                flyingChip={flyingChip}
                poppedCategoryId={poppedCategoryId}
                rollingCategoryId={rollingCategoryId}
                onRunMerge={handleRunCategoryMerge}
                onDismissMerge={(id) => dismissSuggestion(id)}
                onOpenGraph={switchToGraphMode}
                onOpenFeed={switchToFeedMode}
                onOpenAuthSheet={() => {
                  closeDrawer();
                  setShowAuthLinkSheet(true);
                }}
                onOpenTrash={() => {
                  setViewStoreMode("TRASH");
                  setSubScreen("trash");
                  closeDrawer();
                }}
                onOpenSettings={() => {
                  setSubScreen("settings");
                  closeDrawer();
                }}
                trashCount={trashedMemos.length}
                isGuest={isGuest}
                authProvider={socialProvider}
              />
            </div>
          </>
        )}

        {/* ACCOUNT LINKING BOTTOM SHEET */}
        {showAuthLinkSheet && (
          <AuthLinkSheet
            isMobileView={isMobileView}
            isGuest={isGuest}
            authProvider={socialProvider}
            onClose={() => setShowAuthLinkSheet(false)}
            onSelectAuth={(provider) => {
              setShowAuthLinkSheet(false);
              void handleSocialLogin(provider);
            }}
            onOpenTerms={() => {
              setShowAuthLinkSheet(false);
              setSubScreen("terms");
            }}
            onOpenPrivacy={() => {
              setShowAuthLinkSheet(false);
              setSubScreen("privacy");
            }}
          />
        )}

        {/* FIXED-HEIGHT INTEGRATED ACTION BOTTOM SHEET */}
        {actionSheetMemo && actionSheetState && (
          <MemoActionSheet
            isMobileView={isMobileView}
            memo={actionSheetMemo}
            initialTab={actionSheetState.initialTab}
            categories={categories}
            onClose={closeActionSheet}
            onEdit={() => handleStartOmnibarEdit(actionSheetMemo)}
            onCopy={() => {
              try {
                navigator.clipboard?.writeText(actionSheetMemo.content);
              } catch {
                // ignore
              }
              closeActionSheet();
              showToast("메모 내용을 복사했습니다.");
            }}
            onAssignCategory={(targetCategory, isNew) => {
              assignCategoryMutation.mutate({
                memoId: actionSheetMemo.id,
                targetCategory,
                isNew,
              });
              closeActionSheet();
            }}
            onDelete={() => {
              softDeleteMutation.mutate({
                id: actionSheetMemo.id,
                categoryId: actionSheetMemo.categoryId,
              });
              if (editingMemoId === actionSheetMemo.id) {
                cancelEdit();
              }
              if (graphFocusedId === actionSheetMemo.id) {
                setGraphFocusedId(null);
              }
              closeActionSheet();
            }}
          />
        )}

        {/* TIER 3: FLOATING PAPER LOADING OVERLAY */}
        <PaperLoadingOverlay label={paperLoadingLabel} />
      </div>
    </div>
  );
}
