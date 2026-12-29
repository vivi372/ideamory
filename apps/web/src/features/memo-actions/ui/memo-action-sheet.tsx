"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { matchSorter } from "match-sorter";
import type { CategoryResponseDto, MemoResponseDto } from "@ideamory/api-spec";
import { formatMemoTimestamp } from "@/entities/memo";
import { normalizeCategoryName } from "@/shared/lib/text-utils";
import { generateUuidV7 } from "@/shared/lib/uuid-v7";

const ICON_STROKE = 1.25;

export interface MemoActionSheetProps {
  isMobileView: boolean;
  memo: MemoResponseDto;
  initialTab: "actions" | "category";
  categories: CategoryResponseDto[];
  onClose: () => void;
  onEdit: () => void;
  onCopy: () => void;
  onAssignCategory: (
    targetCategory: CategoryResponseDto,
    isNew: boolean,
  ) => void;
  onDelete: () => void;
}

/**
 * 고정 높이(412px) 2단 슬라이드 통합 액션 바텀시트입니다.
 * 1단에서는 작성 일시·수정·복사·카테고리 변경·삭제를 제공하고,
 * 2단에서는 `match-sorter` 기반 0ms 클라이언트 필터링 및 신규 카테고리 생성을 지원합니다.
 */
export function MemoActionSheet({
  isMobileView,
  memo,
  initialTab,
  categories,
  onClose,
  onEdit,
  onCopy,
  onAssignCategory,
  onDelete,
}: MemoActionSheetProps) {
  const [tab, setTab] = useState<"actions" | "category">(initialTab);
  const [query, setQuery] = useState("");
  const [isClosing, setIsClosing] = useState(false);

  const handleRequestClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(onClose, 250);
  };

  const normalizedQuery = normalizeCategoryName(query);
  const filtered = useMemo(() => {
    if (!normalizedQuery) return categories;
    return matchSorter(categories, normalizedQuery, { keys: ["name"] });
  }, [categories, normalizedQuery]);

  const canCreate =
    normalizedQuery.length > 0 &&
    normalizedQuery.length <= 10 &&
    !categories.some(
      (c) => c.name.toLowerCase() === normalizedQuery.toLowerCase(),
    );

  return (
    <div
      onClick={handleRequestClose}
      className={`absolute inset-0 z-50 bg-[#2E2620]/20 flex justify-center ${
        isMobileView ? "items-end p-0" : "items-center p-4"
      } ${isClosing ? "animate-backdrop-out" : "animate-backdrop-in"}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`tactile-card w-full p-5 flex flex-col overflow-hidden ${
          isMobileView
            ? `h-[436px] rounded-t-[24px] ${isClosing ? "animate-sheet-down" : "animate-sheet-up"}`
            : `h-[412px] max-w-md rounded-[22px] ${isClosing ? "animate-modal-out" : "animate-modal-in"}`
        }`}
      >
        {isMobileView && (
          <div className="w-9 h-1 rounded-full bg-[#2E2620]/15 mx-auto mb-3 shrink-0" />
        )}

        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-2">
            {tab === "category" && initialTab === "actions" && (
              <button
                type="button"
                onClick={() => setTab("actions")}
                aria-label="이전"
                className="p-1 -ml-1 text-[#2E2620]/60 hover:text-[#2E2620]"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={ICON_STROKE} />
              </button>
            )}
            <h3 className="font-editorial text-[15.5px] font-semibold tracking-[-0.02em] text-[#2E2620]">
              {tab === "actions" ? "메모 관리" : "카테고리 변경"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="닫기"
            className="p-1 text-[#2E2620]/50 hover:text-[#2E2620]"
          >
            <X className="w-4 h-4" strokeWidth={ICON_STROKE} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <div
            style={{
              transform:
                tab === "actions" ? "translateX(0%)" : "translateX(-50%)",
              transition: "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="w-[200%] h-full flex"
          >
            {/* Slide 1: Memo Actions */}
            <div className="w-1/2 h-full pr-1 flex flex-col justify-between gap-3">
              <div className="bg-[#EDE7DC] rounded-xl p-3.5">
                <p className="text-[13.5px] leading-[20px] text-[#2E2620] line-clamp-2">
                  {memo.content}
                </p>
                <div className="mt-2.5 pt-2 border-t border-[#2E2620]/[0.08] flex items-center justify-between text-[11.5px] text-[#2E2620]/55">
                  <span>작성 일시</span>
                  <span className="tabular-nums font-medium text-[#2E2620]">
                    {formatMemoTimestamp(memo.createdAt)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onEdit}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[13.5px] font-medium text-[#2E2620] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Pencil
                      className="w-4 h-4 text-[#2E2620]/65"
                      strokeWidth={ICON_STROKE}
                    />
                    수정
                  </span>
                  <span className="text-[11px] text-[#2E2620]/45">
                    하단 입력창에서 편집
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onCopy}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[13.5px] font-medium text-[#2E2620] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Copy
                      className="w-4 h-4 text-[#2E2620]/65"
                      strokeWidth={ICON_STROKE}
                    />
                    복사
                  </span>
                  <span className="text-[11px] text-[#2E2620]/45">
                    클립보드에 저장
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("category")}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#EDE7DC] hover:bg-[#E4DCCE] text-[13.5px] font-medium text-[#2E2620] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Tag
                      className="w-4 h-4 text-[#2E2620]/65"
                      strokeWidth={ICON_STROKE}
                    />
                    카테고리 변경
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11.5px] text-[#2E2620]/55">
                    {memo.categoryName || "미분류"}
                    <ChevronRight
                      className="w-3.5 h-3.5"
                      strokeWidth={ICON_STROKE}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onDelete}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#B54A3E]/10 hover:bg-[#B54A3E]/15 text-[13.5px] font-medium text-[#B54A3E] flex items-center gap-2.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={ICON_STROKE} />
                  휴지통으로 삭제
                </button>
              </div>
            </div>

            {/* Slide 2: Category Picker */}
            <div className="w-1/2 h-full pl-1 flex flex-col gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="카테고리 검색 또는 새 이름 (최대 10자)..."
                className="shrink-0 w-full px-3 py-2 rounded-xl bg-[#EDE7DC] text-[13px] text-[#2E2620] placeholder:text-[#2E2620]/40 focus:outline-none"
              />

              <div className="flex-1 overflow-y-auto py-1">
                <div className="flex flex-wrap gap-2">
                  {filtered.map((cat) => {
                    const active = cat.id === memo.categoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onAssignCategory(cat, false)}
                        className={`px-3 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                          active
                            ? "bg-[#2E2620] text-[#F7F3EC] font-medium"
                            : "bg-[#EDE7DC] text-[#2E2620] hover:bg-[#E4DCCE]"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {canCreate && (
                <button
                  type="button"
                  onClick={() =>
                    onAssignCategory(
                      {
                        id: generateUuidV7(),
                        name: normalizedQuery,
                        memoCount: 1,
                      },
                      true,
                    )
                  }
                  className="shrink-0 w-full py-2.5 px-3 rounded-xl bg-[#96BCBC] text-[#234344] text-[13px] font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.6} />“
                  {normalizedQuery}” 새 카테고리로 지정
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
