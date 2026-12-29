"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Search, Sparkles } from "lucide-react";

type DemoMode = "memo" | "search" | "ai";

/**
 * `/guide` 페이지 상단 V32 Hero 섹션 컴포넌트입니다.
 * 실제 Ideamory V32 메모 행과 하단 3모드 썸존 옴니바를 재현한 인터랙티브 데모를 제공합니다.
 */
export function GuideHero() {
  const [mode, setMode] = useState<DemoMode>("memo");
  const [draft, setDraft] = useState("@아이디어 다음 주 회의 안건 정리");
  const [memoCategory, setMemoCategory] = useState("아이디어");
  const [memoText, setMemoText] = useState("다음 주 회의 안건 정리");
  const [saved, setSaved] = useState(false);

  const handleAction = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (mode === "memo") {
      const directiveMatch = trimmed.match(/^@([^\s]+)\s+([\s\S]+)$/);
      if (directiveMatch) {
        setMemoCategory(directiveMatch[1].slice(0, 10));
        setMemoText(directiveMatch[2].trim());
      } else {
        setMemoCategory("미분류");
        setMemoText(trimmed);
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1600);
    }
  };

  return (
    <section className="pt-8 pb-6 text-center space-y-5" aria-labelledby="guide-title">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE7DC]/80 border border-[#2E2620]/10 text-[10.5px] font-semibold tracking-[0.08em] text-[#437273] uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-[#437273]" />
        <span>YOUR MEMORY CACHE</span>
      </div>

      <h1
        id="guide-title"
        className="font-editorial text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.32] text-[#2E2620]"
      >
        생각은 가볍게 담고,
        <br />
        <span className="text-[#437273]">의미는 자연스럽게 이어져요.</span>
      </h1>

      <p className="text-[14px] leading-[22px] text-[#2E2620]/65 max-w-md mx-auto">
        정리보다 먼저 기록하세요.
        <br />
        Ideamory가 당신의 생각을 기억하고 연결합니다.
      </p>

      {/* V32 Interactive Memo + 3-Mode Omnibar Preview */}
      <div className="max-w-md mx-auto bg-[#FDFBF7] border border-[#2E2620]/10 rounded-3xl p-4 text-left shadow-[0_8px_28px_rgba(46,38,32,0.06)] space-y-3">
        <div className="flex items-center justify-between text-[11px] text-[#2E2620]/45 px-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#437273] animate-pulse" />
            V32 퀵 캡처 미리보기
          </span>
          <span className="tabular-nums font-mono text-[10.5px]">00:00.1</span>
        </div>

        {/* V32 Memo Row */}
        <div
          className={`rounded-2xl border px-3.5 py-3 transition-colors ${
            saved
              ? "bg-[#437273]/[0.07] border-[#437273]/35"
              : "bg-[#F7F3EC]/80 border-[#2E2620]/[0.08]"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#2E2620]/45 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span>방금 전</span>
              <span className="px-2 py-0.5 rounded-full bg-[#437273]/12 text-[#437273] font-medium text-[10.5px]">
                {memoCategory}
              </span>
            </span>
            <span className="text-[10.5px] font-medium text-[#437273]">
              {saved ? "저장됨 ✓" : "[연결 2]"}
            </span>
          </div>
          <p className="text-[13.5px] leading-[20px] text-[#2E2620]">{memoText}</p>
        </div>

        {/* V32 3-Mode Thumb Omnibar */}
        <div className="pt-1 space-y-2">
          <div className="inline-flex items-center rounded-full bg-[#EDE7DC]/80 p-0.5 border border-[#2E2620]/[0.07]">
            {(
              [
                { id: "memo", label: "메모" },
                { id: "search", label: "검색" },
                { id: "ai", label: "AI" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                  mode === tab.id
                    ? "bg-[#2E2620] text-[#FDFBF7] shadow-sm"
                    : "text-[#2E2620]/55 hover:text-[#2E2620]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-[#F7F3EC] border border-[#2E2620]/12 px-3 py-2">
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  handleAction();
                }
              }}
              placeholder={
                mode === "memo"
                  ? "@카테고리 형태로 바로 입력하세요..."
                  : mode === "search"
                    ? "키워드나 문맥으로 검색하세요..."
                    : "내 메모를 바탕으로 AI에게 질문하세요..."
              }
              aria-label="V32 옴니바 미리보기 입력"
              className="flex-1 min-w-0 bg-transparent text-[13px] text-[#2E2620] placeholder:text-[#2E2620]/35 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAction}
              aria-label="옴니바 실행"
              className="shrink-0 w-8 h-8 rounded-full bg-[#2E2620] text-[#FDFBF7] flex items-center justify-center active:scale-95 transition-transform"
            >
              {saved ? (
                <Check className="w-4 h-4" strokeWidth={1.8} />
              ) : mode === "search" ? (
                <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
              ) : mode === "ai" ? (
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
              ) : (
                <ArrowUp className="w-4 h-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </div>

      <a
        href="#guide-features"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#437273] hover:underline pt-1"
      >
        <span>핵심 기능 한눈에 둘러보기</span>
        <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.6} />
      </a>
    </section>
  );
}
