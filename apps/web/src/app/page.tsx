"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buildActiveCategories } from "@/entities/category";
import type { MemoItem } from "@/entities/memo";
import {
  AuthLinkSheet,
  GuestResetModal,
  LegalOverlayView,
  resetMockGuestData,
  setMockAuthProvider,
  useMockDrawerSwipe,
} from "@/features/auth-drawer";
import {
  dismissMockMergeSuggestion,
  mergeMockCategory,
} from "@/features/category-merge";
import {
  MemoActionSheet,
  useActionSheetStore,
} from "@/features/memo-actions";
import {
  assignMockMemoCategory,
  createMockMemo,
  emptyMockTrash,
  permanentDeleteMockMemo,
  restoreMockMemo,
  softDeleteMockMemo,
  updateMockMemoContent,
  useOmnibarStore,
  type OmnibarMode,
} from "@/features/memo-capture";
import {
  runMockHybridSearch,
  useMockSearchStore,
} from "@/features/memo-search";
import { useMockDbStore } from "@/shared/api/mock";
import { STORAGE_KEYS } from "@/shared/config/storage-keys";
import { triggerMechanicalTick } from "@/shared/lib/sound-tick";
import { readClientStorage, writeClientStorage } from "@/shared/lib/storage";
import { PaperLoadingOverlay } from "@/shared/ui/paper-loading-overlay";
import { MockKnowledgeGraphView } from "@/widgets/knowledge-graph";
import { FeedWorkspaceView } from "@/widgets/memo-timeline";
import {
  NavigationDrawerContent,
  type FlyingChipState,
} from "@/widgets/navigation-drawer";
import { SettingsView } from "@/widgets/settings-view";
import { SlimHeader, type ActiveSubScreen } from "@/widgets/slim-header";
import { ThumbOmnibar } from "@/widgets/thumb-omnibar";
import { TrashView } from "@/widgets/trash-view";

/**
 * Ideamory 메인 피드·지식망·서브스크린 Composition Root 페이지입니다.
 * 1단계 Mock 단독 실행 환경으로 백엔드 REST API 없이 인메모리 시드 데이터와
 * Mock 어댑터(`features/<feature>/api/`)만으로 전체 인터랙션을 구동합니다.
 */
export default function HomePage() {
  const router = useRouter();

  // Core Mock Data (Zustand 인메모리 저장소 구독)
  const memos = useMockDbStore((s) => s.memos);
  const edges = useMockDbStore((s) => s.edges);
  const authProvider = useMockDbStore((s) => s.authProvider);
  const mergeDismissed = useMockDbStore((s) => s.mergeDismissed);

  // Omnibar Store
  const omnibarMode = useOmnibarStore((s) => s.mode);
  const drafts = useOmnibarStore((s) => s.drafts);
  const editingMemoId = useOmnibarStore((s) => s.editingMemoId);
  const editDraft = useOmnibarStore((s) => s.editDraft);
  const clipboardUrl = useOmnibarStore((s) => s.clipboardUrl);
  const setOmnibarMode = useOmnibarStore((s) => s.setMode);
  const setDraft = useOmnibarStore((s) => s.setDraft);
  const startEdit = useOmnibarStore((s) => s.startEdit);
  const setEditDraft = useOmnibarStore((s) => s.setEditDraft);
  const cancelEdit = useOmnibarStore((s) => s.cancelEdit);
  const pasteClipboardUrl = useOmnibarStore((s) => s.pasteClipboardUrl);
  const dismissClipboardUrl = useOmnibarStore((s) => s.dismissClipboardUrl);

  // Action Sheet Store
  const actionSheetState = useActionSheetStore((s) => s.target);
  const openActionSheet = useActionSheetStore((s) => s.openSheet);
  const closeActionSheet = useActionSheetStore((s) => s.closeSheet);

  // Search & AI Briefing Store
  const executedSearchQuery = useMockSearchStore((s) => s.executedQuery);
  const aiLoading = useMockSearchStore((s) => s.aiLoading);
  const aiBriefing = useMockSearchStore((s) => s.aiBriefing);
  const executeSearch = useMockSearchStore((s) => s.executeSearch);
  const executeAiQuery = useMockSearchStore((s) => s.executeAiQuery);

  // Responsive Viewport & Navigation State
  const [isMobileView, setIsMobileView] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"feed" | "graph">("feed");
  const [graphThreshold, setGraphThreshold] = useState<number>(0.75);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const [subScreen, setSubScreen] = useState<ActiveSubScreen>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // 3-Tier Loading States
  const isSkeletonLoading = !hydrated;
  const [paperLoadingLabel, setPaperLoadingLabel] = useState<string | null>(
    null,
  );

  // Category Merge Animation States (되돌리기 UI 없음)
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [flyingChip, setFlyingChip] = useState<FlyingChipState | null>(null);
  const [poppedCategory, setPoppedCategory] = useState<string | null>(null);
  const [rollingCategory, setRollingCategory] = useState<string | null>(null);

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
  const [graphRevealed, setGraphRevealed] = useState<boolean>(true);
  const [graphFocusedId, setGraphFocusedId] = useState<string | null>(null);

  // Modals & Toast
  const [showAuthLinkSheet, setShowAuthLinkSheet] = useState<boolean>(false);
  const [showGuestResetConfirm, setShowGuestResetConfirm] =
    useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const omnibarInputRef = useRef<HTMLTextAreaElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const appFrameRef = useRef<HTMLDivElement | null>(null);
  const drawerCloseTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastBackPressRef = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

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
    setViewMode(storedView);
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
    writeClientStorage(STORAGE_KEYS.VIEW_MODE, viewMode);
  }, [viewMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeClientStorage(STORAGE_KEYS.GRAPH_THRESHOLD, graphThreshold);
  }, [graphThreshold, hydrated]);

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
      showGuestResetConfirm ||
      showAuthLinkSheet,
    isGraphMode: viewMode === "graph" && subScreen === null,
    appFrameRef,
  });

  // Derived Selectors
  const activeMemos = useMemo(
    () => memos.filter((m) => m.deletedAt === null),
    [memos],
  );
  const trashedMemos = useMemo(
    () => memos.filter((m) => m.deletedAt !== null),
    [memos],
  );
  const activeCategories = useMemo(
    () => buildActiveCategories(activeMemos, mergeDismissed),
    [activeMemos, mergeDismissed],
  );

  const hasMergeSuggestion = useMemo(
    () =>
      !mergeDismissed &&
      activeCategories.some((c) => c.name === "코딩") &&
      activeCategories.some((c) => c.name === "개발"),
    [activeCategories, mergeDismissed],
  );

  useEffect(() => {
    if (
      selectedCategory &&
      !activeCategories.some((c) => c.name === selectedCategory)
    ) {
      setSelectedCategory(null);
    }
  }, [activeCategories, selectedCategory]);

  const displayedMemos = useMemo(() => {
    if (!selectedCategory) return activeMemos;
    return activeMemos.filter((m) => m.category === selectedCategory);
  }, [activeMemos, selectedCategory]);

  const getRelatedMemos = useCallback(
    (memoId: string): MemoItem[] => {
      const relatedIds = edges
        .filter(
          (e) =>
            (e.source === memoId || e.target === memoId) && e.similarity >= 0.65,
        )
        .sort((a, b) => b.similarity - a.similarity)
        .map((e) => (e.source === memoId ? e.target : e.source));
      return relatedIds
        .map((id) => activeMemos.find((m) => m.id === id))
        .filter((m): m is MemoItem => Boolean(m))
        .slice(0, 3);
    },
    [edges, activeMemos],
  );

  const searchResults = useMemo(
    () => runMockHybridSearch(executedSearchQuery, activeMemos, edges),
    [executedSearchQuery, activeMemos, edges],
  );

  const currentInputValue = editingMemoId ? editDraft : drafts[omnibarMode];
  const actionSheetMemo = actionSheetState
    ? memos.find((m) => m.id === actionSheetState.memoId) || null
    : null;

  // Android Back Stack & Keyboard Shortcuts
  const handleAndroidBack = useCallback(() => {
    if (showGuestResetConfirm) {
      setShowGuestResetConfirm(false);
      return;
    }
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
      return;
    }
    if (editingMemoId) {
      cancelEdit();
      return;
    }
    if (subScreen === "search" || subScreen === "ai") {
      setSubScreen(null);
      setOmnibarMode("memo");
      return;
    }
    if (viewMode === "graph" && graphFocusedId) {
      setGraphFocusedId(null);
      return;
    }

    const now = Date.now();
    if (now - lastBackPressRef.current < 2000) {
      lastBackPressRef.current = 0;
      showToast("앱이 종료됩니다.");
    } else {
      lastBackPressRef.current = now;
      showToast("한 번 더 누르면 앱이 종료됩니다.");
    }
  }, [
    showGuestResetConfirm,
    subScreen,
    showAuthLinkSheet,
    actionSheetState,
    closeActionSheet,
    isMobileView,
    drawerProgressRef,
    updateDrawerProgress,
    editingMemoId,
    cancelEdit,
    setOmnibarMode,
    viewMode,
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
        if (viewMode === "graph" && subScreen === null) {
          omnibarInputRef.current?.focus();
          return;
        }
        setOmnibarMode("search");
        omnibarInputRef.current?.focus();
        return;
      }
      if (e.altKey && (e.key === "1" || e.key === "2" || e.key === "3")) {
        e.preventDefault();
        if (viewMode === "graph" && subScreen === null) {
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
  }, [handleAndroidBack, viewMode, subScreen, setOmnibarMode]);

  // Action Handlers
  const switchToGraphMode = () => {
    closeDrawer();
    setSubScreen(null);
    setOmnibarMode("memo");
    setGraphRevealed(false);
    setGraphFocusedId(null);
    setPaperLoadingLabel("메모 연결망 그리는 중...");
    window.setTimeout(() => {
      setViewMode("graph");
      setPaperLoadingLabel(null);
      window.setTimeout(() => setGraphRevealed(true), 40);
    }, 680);
  };

  const switchToFeedMode = () => {
    closeDrawer();
    setSubScreen(null);
    setViewMode("feed");
  };

  const handleConfirmGuestReset = () => {
    setShowGuestResetConfirm(false);
    resetMockGuestData();
    setSelectedCategory(null);
    cancelEdit();
    setGraphFocusedId(null);
    setSubScreen(null);
    setViewMode("feed");
    showToast("게스트 데이터가 초기화되었습니다.");
  };

  const handleEmptyTrash = () => {
    if (trashedMemos.length === 0) return;
    setPaperLoadingLabel("휴지통 비우는 중...");
    window.setTimeout(() => {
      emptyMockTrash();
      setPaperLoadingLabel(null);
      showToast("휴지통을 모두 비웠습니다.");
    }, 680);
  };

  const handleStartOmnibarEdit = (memo: MemoItem) => {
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

  const handleJumpToMemoInFeed = (memo: MemoItem) => {
    if (selectedCategory && memo.category !== selectedCategory) {
      setSelectedCategory(null);
    }
    setSubScreen(null);
    setViewMode("feed");
    setFocusedFeedMemoId(memo.id);

    if (focusTimerRef.current) window.clearTimeout(focusTimerRef.current);
    window.setTimeout(() => {
      const targetEl = memoRowRefs.current[memo.id];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);
    focusTimerRef.current = window.setTimeout(() => {
      setFocusedFeedMemoId(null);
    }, 1700);
  };

  const handleOmnibarSubmit = () => {
    const trimmed = currentInputValue.trim();
    if (!trimmed) return;

    if (editingMemoId) {
      updateMockMemoContent(editingMemoId, trimmed);
      cancelEdit();
      showToast("메모가 수정되었습니다.");
      return;
    }

    const effectiveMode: OmnibarMode =
      viewMode === "graph" && subScreen === null ? "memo" : omnibarMode;

    if (effectiveMode === "memo") {
      createMockMemo(trimmed, selectedCategory);
      setDraft("memo", "");
      if (subScreen !== null) setSubScreen(null);
      return;
    }

    if (effectiveMode === "search") {
      executeSearch(trimmed);
      setSubScreen("search");
      return;
    }

    if (effectiveMode === "ai") {
      setDraft("ai", "");
      omnibarInputRef.current?.blur();
      setSubScreen("ai");
      executeAiQuery(trimmed);
    }
  };

  const handleRunCategoryMerge = (
    sourceName: string,
    targetName: string,
    sourceEl: HTMLElement | null,
    targetEl: HTMLElement | null,
    containerEl: HTMLElement | null,
  ) => {
    if (isMerging || sourceName === targetName) return;
    setIsMerging(true);

    const sourceCount =
      activeCategories.find((c) => c.name === sourceName)?.count || 0;
    const targetCount =
      activeCategories.find((c) => c.name === targetName)?.count || 0;
    const targetSelected =
      selectedCategory === targetName && subScreen === null;

    if (sourceEl && targetEl && containerEl) {
      const cRect = containerEl.getBoundingClientRect();
      const sRect = sourceEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();

      setFlyingChip({
        sourceName,
        targetName,
        label: sourceName,
        count: sourceCount,
        targetLabel: targetName,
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
      mergeMockCategory(sourceName, targetName);
      if (selectedCategory === sourceName) {
        setSelectedCategory(targetName);
      }
      setPoppedCategory(targetName);
      setRollingCategory(targetName);
      triggerMechanicalTick(audioCtxRef);
      setIsMerging(false);
      showToast(`‘${sourceName}’을 ‘${targetName}’로 합쳤습니다.`);

      window.setTimeout(() => {
        setPoppedCategory(null);
        setRollingCategory(null);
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

  const showOmnibar =
    subScreen === null || subScreen === "search" || subScreen === "ai";

  return (
    <div className="h-[100dvh] w-full bg-[#F7F3EC] overflow-hidden">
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
              viewMode={viewMode}
              subScreen={subScreen}
              activeCategories={activeCategories}
              totalActiveCount={activeMemos.length}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                if (subScreen !== null) setSubScreen(null);
              }}
              hasMergeSuggestion={hasMergeSuggestion}
              isMerging={isMerging}
              flyingChip={flyingChip}
              poppedCategory={poppedCategory}
              rollingCategory={rollingCategory}
              onRunMerge={handleRunCategoryMerge}
              onDismissMerge={() => {
                dismissMockMergeSuggestion();
                showToast("병합 제안을 삭제했습니다.");
              }}
              onOpenGraph={switchToGraphMode}
              onOpenFeed={switchToFeedMode}
              onOpenAuthSheet={() => setShowAuthLinkSheet(true)}
              onOpenTrash={() => setSubScreen("trash")}
              onOpenSettings={() => setSubScreen("settings")}
              trashCount={trashedMemos.length}
              authProvider={authProvider}
            />
          </aside>
        )}

        {/* Main Workspace */}
        <div
          style={
            isMobileView
              ? {
                  transform: `translateX(${drawerProgress * 28}px) scale(${
                    1 - drawerProgress * 0.02
                  })`,
                  transition: isDrawerDragging
                    ? "none"
                    : "transform 460ms cubic-bezier(0.19, 1, 0.22, 1)",
                }
              : undefined
          }
          className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#F7F3EC]"
        >
          <SlimHeader
            isMobileView={isMobileView}
            viewMode={viewMode}
            subScreen={subScreen}
            selectedCategory={selectedCategory}
            displayedCount={displayedMemos.length}
            trashedCount={trashedMemos.length}
            hasMergeSuggestion={hasMergeSuggestion}
            graphThreshold={graphThreshold}
            onOpenDrawer={openDrawer}
            onClearCategory={() => setSelectedCategory(null)}
            onChangeThreshold={setGraphThreshold}
            onBackSubScreen={() => {
              if (subScreen === "terms" || subScreen === "privacy") {
                setSubScreen("settings");
              } else {
                setSubScreen(null);
                setOmnibarMode("memo");
              }
            }}
            onEmptyTrash={handleEmptyTrash}
          />

          {/* Main Content Area */}
          {subScreen === "settings" ? (
            <SettingsView
              authProvider={authProvider}
              onOpenAuthSheet={() => setShowAuthLinkSheet(true)}
              onRequestGuestReset={() => setShowGuestResetConfirm(true)}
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
              onRestore={(id) => {
                restoreMockMemo(id);
                showToast("메모를 복구했습니다.");
              }}
              onPermanentDelete={(id) => {
                permanentDeleteMockMemo(id);
                showToast("메모를 영구 삭제했습니다.");
              }}
            />
          ) : subScreen === null && viewMode === "graph" ? (
            <MockKnowledgeGraphView
              isMobileView={isMobileView}
              memos={displayedMemos}
              edges={edges}
              threshold={graphThreshold}
              revealed={graphRevealed}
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
              aiLoading={aiLoading}
              aiBriefing={aiBriefing}
              executedSearchQuery={executedSearchQuery}
              searchResults={searchResults}
              displayedMemos={displayedMemos}
              activeMemos={activeMemos}
              expandedRelatedIds={expandedRelatedIds}
              editingMemoId={editingMemoId}
              focusedFeedMemoId={focusedFeedMemoId}
              memoRowRefs={memoRowRefs}
              getRelatedMemos={getRelatedMemos}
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
              onOpenLink={handleOpenLink}
            />
          )}

          {/* FLOATING 3-CARD DRUM-ROLLING OMNIBAR */}
          {showOmnibar && (
            <ThumbOmnibar
              inputRef={omnibarInputRef}
              audioCtxRef={audioCtxRef}
              mode={omnibarMode}
              memoOnly={viewMode === "graph" && subScreen === null}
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
                transition: isDrawerDragging ? "none" : "opacity 420ms ease",
              }}
              className={`absolute inset-0 z-40 bg-[#2E2620]/20 ${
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
                  : "transform 460ms cubic-bezier(0.19, 1, 0.22, 1)",
                boxShadow:
                  drawerProgress > 0.01 && drawerProgress < 0.99
                    ? "10px 0 28px rgba(46, 38, 32, 0.18), 2px 0 0 #2E2620"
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
                viewMode={viewMode}
                subScreen={subScreen}
                activeCategories={activeCategories}
                totalActiveCount={activeMemos.length}
                selectedCategory={selectedCategory}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  if (subScreen !== null) setSubScreen(null);
                  if (drawerCloseTimerRef.current) {
                    window.clearTimeout(drawerCloseTimerRef.current);
                  }
                  drawerCloseTimerRef.current = window.setTimeout(() => {
                    closeDrawer();
                  }, 260);
                }}
                hasMergeSuggestion={hasMergeSuggestion}
                isMerging={isMerging}
                flyingChip={flyingChip}
                poppedCategory={poppedCategory}
                rollingCategory={rollingCategory}
                onRunMerge={handleRunCategoryMerge}
                onDismissMerge={() => {
                  dismissMockMergeSuggestion();
                  showToast("병합 제안을 삭제했습니다.");
                }}
                onOpenGraph={switchToGraphMode}
                onOpenFeed={switchToFeedMode}
                onOpenAuthSheet={() => {
                  closeDrawer();
                  setShowAuthLinkSheet(true);
                }}
                onOpenTrash={() => {
                  setSubScreen("trash");
                  closeDrawer();
                }}
                onOpenSettings={() => {
                  setSubScreen("settings");
                  closeDrawer();
                }}
                trashCount={trashedMemos.length}
                authProvider={authProvider}
              />
            </div>
          </>
        )}

        {/* ACCOUNT LINKING BOTTOM SHEET */}
        {showAuthLinkSheet && (
          <AuthLinkSheet
            isMobileView={isMobileView}
            authProvider={authProvider}
            onClose={() => setShowAuthLinkSheet(false)}
            onSelectAuth={(provider) => {
              setMockAuthProvider(provider);
              setShowAuthLinkSheet(false);
              showToast(
                provider === "guest"
                  ? "연동이 해제되어 게스트 모드로 전환되었습니다."
                  : provider === "kakao"
                    ? "카카오 계정으로 백업이 연결되었습니다."
                    : provider === "google"
                      ? "Google 계정으로 백업이 연결되었습니다."
                      : "GitHub 계정으로 백업이 연결되었습니다.",
              );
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
            categories={activeCategories.map((c) => c.name)}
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
            onAssignCategory={(cat) => {
              assignMockMemoCategory(actionSheetMemo.id, cat);
              closeActionSheet();
              showToast(`‘${cat}’ 카테고리로 변경했습니다.`);
            }}
            onDelete={() => {
              softDeleteMockMemo(actionSheetMemo.id);
              if (editingMemoId === actionSheetMemo.id) {
                cancelEdit();
              }
              if (graphFocusedId === actionSheetMemo.id) {
                setGraphFocusedId(null);
              }
              closeActionSheet();
              showToast("메모가 휴지통으로 이동했습니다.");
            }}
          />
        )}

        {/* GUEST RESET CONFIRMATION MODAL */}
        <GuestResetModal
          open={showGuestResetConfirm}
          onCancel={() => setShowGuestResetConfirm(false)}
          onConfirm={handleConfirmGuestReset}
        />

        {/* TIER 3: FLOATING PAPER LOADING OVERLAY */}
        <PaperLoadingOverlay label={paperLoadingLabel} />

        {/* FLOATING TOAST */}
        {toastMessage && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-[65] px-4 py-2 rounded-full bg-[#2E2620] text-[#F7F3EC] text-[12px] font-medium whitespace-nowrap animate-pill-up">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
