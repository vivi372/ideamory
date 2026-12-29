"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  FolderInput,
  Globe,
  KeyRound,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { IdeamoryWordmark } from "@/shared/ui";
import { GUIDE_FEATURES } from "./guide-data";

function DirectivePreview() {
  const presets = [
    { tag: "@아이디어", text: "비 오는 날 읽기 좋은 에세이 모음" },
    { tag: "@개발", text: "PostgreSQL pgvector HNSW 인덱스 튜닝" },
    { tag: "@독서", text: "사피엔스 3부 인류의 통합 메모" },
  ] as const;
  const [selected, setSelected] = useState(0);
  const current = presets[selected];

  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {presets.map((item, idx) => (
          <button
            key={item.tag}
            type="button"
            onClick={() => setSelected(idx)}
            className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors ${
              selected === idx
                ? "bg-[#437273] text-[#FDFBF7]"
                : "bg-[#EDE7DC] text-[#2E2620]/80 hover:text-[#2E2620]"
            }`}
          >
            {item.tag}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 px-3 py-2.5 text-[13px] text-[#2E2620]/90">
        <span className="text-[#2F595A] font-semibold mr-1">{current.tag}</span>
        <span>{current.text}</span>
      </div>

      <div className="rounded-xl bg-[#FDFBF7] border border-[#2E2620]/15 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full bg-[#437273]/15 text-[#2F595A] text-[11px] font-semibold">
              {current.tag.replace("@", "")}
            </span>
            <span className="text-[11px] font-medium text-[#2E2620]/60">AI 분류 완료</span>
          </div>
          <p className="text-[13px] text-[#2E2620] truncate">{current.text}</p>
        </div>
      </div>
    </div>
  );
}

function ActionSheetPreview() {
  const [feedback, setFeedback] = useState<string>("메모를 탭하면 아래 시트가 열립니다.");
  const actions = [
    { icon: Copy, label: "복사하기", msg: "메모 본문이 클립보드에 복사되었습니다." },
    { icon: Edit3, label: "수정하기", msg: "하단 썸존 옴니바가 수정 모드로 전환됩니다." },
    { icon: FolderInput, label: "카테고리 변경", msg: "기존 카테고리 선택 또는 새 이름으로 이동합니다." },
    { icon: Trash2, label: "삭제하기", msg: "휴지통으로 이동하며 30일 내 원클릭 복구가 가능합니다." },
  ] as const;

  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setFeedback(item.msg)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 text-[12.5px] font-medium text-[#2E2620] hover:border-[#437273]/50 transition-colors text-left"
            >
              <Icon className="w-4 h-4 text-[#437273] shrink-0" strokeWidth={1.6} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[12px] font-medium text-[#2F595A] px-1">{feedback}</p>
    </div>
  );
}

function OgpPreviewCard() {
  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-2.5">
      <div className="text-[13px] text-[#2E2620]">
        좋은 아키텍처 정리 글 발견{" "}
        <span className="text-[#2F595A] font-medium underline underline-offset-2">
          https://ideamory.app/guide
        </span>
      </div>
      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 p-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#FDFBF7] border border-[#2E2620]/10 flex items-center justify-center shrink-0">
          <Globe className="w-4 h-4 text-[#437273]" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#2E2620] truncate">
            Ideamory 사용 가이드 — 0.1초 기억 캐시
          </p>
          <p className="text-[11.5px] text-[#2E2620]/70 truncate">
            ideamory.app · 제목·설명 자동 추출
          </p>
        </div>
      </div>
    </div>
  );
}

function OmnibarModePreview() {
  const [mode, setMode] = useState<"memo" | "search" | "ai">("search");
  const modeDescriptions = {
    memo: "작성 모드: @카테고리 및 일반 메모를 0.1초 만에 캡처합니다.",
    search: "검색 모드: 키워드 + 시맨틱 벡터 2계층 하이브리드 검색을 실행합니다.",
    ai: "AI 모드: 내 메모를 근거로 1장 RAG 브리핑과 [연결 N] 출처를 생성합니다.",
  } as const;

  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-[#EDE7DC] p-0.5">
          {(["memo", "search", "ai"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors ${
                mode === item
                  ? "bg-[#2E2620] text-[#FDFBF7]"
                  : "text-[#2E2620]/70 hover:text-[#2E2620]"
              }`}
            >
              {item === "memo" ? "메모" : item === "search" ? "검색" : "AI"}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-[#2E2620]/60">Ctrl+K / Alt+1~3</span>
      </div>
      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 px-3 py-2.5 flex items-center gap-2 text-[12.5px] text-[#2E2620]/85">
        {mode === "search" && <Search className="w-4 h-4 text-[#437273] shrink-0" />}
        {mode === "ai" && <Sparkles className="w-4 h-4 text-[#437273] shrink-0" />}
        <span>{modeDescriptions[mode]}</span>
      </div>
    </div>
  );
}

function AiBriefingPreview() {
  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-2.5">
      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2F595A]">
        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
        <span>AI 단일 브리핑</span>
      </div>
      <p className="text-[13px] leading-[20px] text-[#2E2620]/90">
        최근 기록하신 메모에 따르면 다음 주 회의에서는{" "}
        <strong className="font-semibold text-[#2E2620]">BYOK API 키 보안 정책</strong>
        <span className="inline-block ml-1 px-1.5 py-0.5 rounded bg-[#437273]/15 text-[#2F595A] text-[11px] font-semibold">
          [연결 1]
        </span>{" "}
        과 모바일 뷰포트 QA 결과를 우선 공유할 예정입니다.
      </p>
    </div>
  );
}

/**
 * 06 · 풀스크린 드로어 & Gooey 카테고리 병합 인터랙티브 데모
 */
function DrawerGooeyMergePreview() {
  const [merged, setMerged] = useState(false);

  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-3.5">
      <div className="flex items-center justify-between pb-2 border-b border-[#2E2620]/10">
        <IdeamoryWordmark className="h-[18px] w-auto" />
        <span className="text-[11px] font-medium text-[#2E2620]/65">
          {merged ? "카테고리 03 · 전체 10" : "카테고리 04 · 전체 10"}
        </span>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5">
        <span
          className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all duration-300 ${
            merged
              ? "bg-[#437273] text-[#FDFBF7] scale-105"
              : "bg-[#EDE7DC] text-[#2E2620]"
          }`}
        >
          개발 {merged ? "05" : "03"}
        </span>
        {!merged && (
          <span className="px-3 py-1 rounded-full bg-[#EDE7DC] text-[#2E2620] text-[12px] font-medium transition-all duration-300">
            개발노트 02
          </span>
        )}
        <span className="px-3 py-1 rounded-full bg-[#EDE7DC] text-[#2E2620] text-[12px] font-medium">
          아이디어 04
        </span>
        <span className="px-3 py-1 rounded-full bg-[#EDE7DC] text-[#2E2620] text-[12px] font-medium">
          독서 01
        </span>
      </div>

      {/* Merge suggestion or merged result */}
      {!merged ? (
        <div className="rounded-xl bg-[#437273]/10 border border-[#437273]/30 p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#437273] shrink-0" />
            <p className="text-[12.5px] font-medium text-[#2E2620] truncate">
              <strong className="font-semibold">개발노트</strong> ➔{" "}
              <strong className="font-semibold">개발</strong> 병합 제안
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMerged(true)}
            className="shrink-0 px-3 py-1 rounded-full bg-[#2E2620] text-[#FDFBF7] text-[11.5px] font-semibold hover:bg-[#2E2620]/90 active:scale-95 transition-all"
          >
            병합하기
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-[#EDE7DC]/70 border border-[#2E2620]/10 p-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2F595A]">
            <Check className="w-4 h-4" strokeWidth={1.8} />
            병합 완료: ‘개발’ 카테고리로 통합되었습니다.
          </span>
          <button
            type="button"
            onClick={() => setMerged(false)}
            className="shrink-0 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#2E2620]/70 hover:text-[#2E2620]"
          >
            <RotateCcw className="w-3 h-3" />
            초기화
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * 07 · 제텔카스텐 지식망(연결도 슬라이더 + 미니맵) & BYOK/MCP 설정 프리뷰
 */
function KnowledgeGraphAndByokPreview() {
  const [threshold, setThreshold] = useState(0.72);
  const [byokTested, setByokTested] = useState(false);

  const showSecondaryEdges = threshold <= 0.75;

  return (
    <div className="space-y-3">
      {/* Knowledge Graph Interactive SVG Preview */}
      <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#2E2620]">
            지식망 · 연결도 {threshold.toFixed(2)}
          </span>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0.55}
              max={0.9}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              aria-label="지식망 연결도 조절"
              className="w-24 accent-[#437273]"
            />
            <span className="px-2 py-0.5 rounded-full bg-[#437273]/15 text-[#2F595A] text-[11px] font-semibold">
              작성 전용 고정
            </span>
          </div>
        </div>

        <div className="relative rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 h-40 overflow-hidden">
          <svg viewBox="0 0 320 150" className="w-full h-full">
            {/* Primary strong link */}
            <line x1="95" y1="78" x2="175" y2="52" stroke="#437273" strokeWidth="2" strokeOpacity="0.6" />
            {/* Secondary similarity links */}
            {showSecondaryEdges && (
              <>
                <line x1="175" y1="52" x2="235" y2="102" stroke="#437273" strokeWidth="1.5" strokeDasharray="4 3" strokeOpacity="0.55" />
                <line x1="95" y1="78" x2="155" y2="115" stroke="#2E2620" strokeWidth="1.2" strokeOpacity="0.25" />
              </>
            )}

            {/* Nodes */}
            <circle cx="95" cy="78" r="7" fill="#437273" />
            <text x="95" y="98" textAnchor="middle" fontSize="10" fill="#2E2620" fontWeight="600">
              BYOK 보안
            </text>

            <circle cx="175" cy="52" r="8" fill="#2E2620" />
            <text x="175" y="36" textAnchor="middle" fontSize="10" fill="#2E2620" fontWeight="600">
              Gemini 연동
            </text>

            <circle cx="235" cy="102" r="6" fill="#437273" />
            <text x="235" y="121" textAnchor="middle" fontSize="10" fill="#2E2620">
              MCP 키
            </text>

            <circle cx="155" cy="115" r="5" fill="#7D7268" />
            <text x="155" y="133" textAnchor="middle" fontSize="9.5" fill="#5A5047">
              지식망 설계
            </text>
          </svg>

          {/* Minimap indicator */}
          <div className="absolute top-2.5 right-2.5 w-16 h-11 rounded-lg bg-[#FDFBF7]/95 border border-[#2E2620]/15 p-1.5 shadow-sm">
            <div className="text-[8px] font-semibold text-[#2E2620]/60 leading-none mb-1">
              미니맵
            </div>
            <div className="relative w-full h-5 bg-[#EDE7DC]/70 rounded">
              <span className="absolute left-2 top-2 w-1.5 h-1.5 rounded-full bg-[#437273]" />
              <span className="absolute left-5 top-1 w-1.5 h-1.5 rounded-full bg-[#2E2620]" />
              <span className="absolute right-2 bottom-1 w-1.5 h-1.5 rounded-full bg-[#437273]" />
            </div>
          </div>
        </div>
      </div>

      {/* BYOK & MCP Settings Card */}
      <div className="bg-[#FDFBF7] border border-[#2E2620]/15 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2E2620]">
            <KeyRound className="w-4 h-4 text-[#437273]" strokeWidth={1.6} />
            <span>설정 ➔ BYOK & MCP 확장</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#437273]/15 text-[#2F595A] text-[11px] font-semibold">
            로컬 전용 저장
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0 rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 px-3 py-2 text-[12px] font-mono text-[#2E2620]/75 truncate">
            AIzaSy•••••••••••••••••••••
          </div>
          <button
            type="button"
            onClick={() => setByokTested((prev) => !prev)}
            className="shrink-0 px-3 py-2 rounded-xl bg-[#2E2620] text-[#FDFBF7] text-[11.5px] font-semibold hover:bg-[#2E2620]/90 transition-colors"
          >
            {byokTested ? "연결 확인됨 ✓" : "연결 테스트"}
          </button>
        </div>

        {byokTested && (
          <div className="rounded-xl bg-[#437273]/10 border border-[#437273]/25 px-3 py-2 text-[12px] font-medium text-[#2F595A]">
            사용 가능 모델: gemini-2.5-flash · gemini-2.5-pro 선택 가능
          </div>
        )}

        <p className="text-[12.5px] leading-[19px] text-[#2E2620]/75">
          개인 Gemini API 키는 DB에 저장하지 않고 브라우저에만 보관하며, 같은 설정 화면에서 외부 AI 에이전트용 MCP 키도 즉시 발급할 수 있습니다.
        </p>
      </div>
    </div>
  );
}

/**
 * `/guide` 페이지의 7개 핵심 기능 섹션(V32 인터랙티브 UI 데모)을 렌더링합니다.
 */
export function GuideFeatureSections() {
  return (
    <section id="guide-features" className="space-y-6 py-4">
      {GUIDE_FEATURES.map((feature) => (
        <article
          key={feature.id}
          className="bg-[#EDE7DC]/65 border border-[#2E2620]/10 rounded-3xl p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#2F595A]">
              <span className="font-mono">{feature.number}</span>
              <span className="text-[#2E2620]/30">·</span>
              <span>{feature.eyebrow}</span>
            </div>
            <h2 className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#2E2620]">
              {feature.title}
            </h2>
            <p className="text-[13.5px] leading-[21px] text-[#2E2620]/80">
              {feature.text}
            </p>
          </div>

          {feature.id === "quick-capture" && <DirectivePreview />}
          {feature.id === "action-sheet" && <ActionSheetPreview />}
          {feature.id === "link-preview" && <OgpPreviewCard />}
          {feature.id === "thumb-omnibar" && <OmnibarModePreview />}
          {feature.id === "ai-briefing" && <AiBriefingPreview />}
          {feature.id === "drawer-merge" && <DrawerGooeyMergePreview />}
          {feature.id === "graph-and-extend" && <KnowledgeGraphAndByokPreview />}
        </article>
      ))}
    </section>
  );
}
