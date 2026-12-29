"use client";

/**
 * 지식망 전환·휴지통 비우기 등 전체 컨텍스트 전환 시 표출되는
 * Tier 3 중앙 플로팅 페이퍼 로딩 오버레이입니다.
 *
 * @param props.label 표시할 로딩 안내 문구 (`null`이면 미표출)
 * @returns 오버레이 JSX 또는 `null`
 */
export function PaperLoadingOverlay({ label }: { label: string | null }) {
  if (!label) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-[60] bg-[#F7F3EC]/80 flex items-center justify-center p-6 animate-memo-in">
      <div className="tactile-card rounded-2xl px-6 py-4 flex flex-col items-center gap-3 min-w-[200px]">
        <div className="flex items-center gap-1.5 h-4">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-1" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#437273] ink-dot-2" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E2620] ink-dot-3" />
        </div>
        <span className="text-[12.5px] font-medium text-[#2E2620]/80 tracking-[-0.01em]">
          {label}
        </span>
      </div>
    </div>
  );
}
