"use client";

import { useState } from "react";
import {
  Copy,
  Edit3,
  FolderInput,
  Globe,
  KeyRound,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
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
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {presets.map((item, idx) => (
          <button
            key={item.tag}
            type="button"
            onClick={() => setSelected(idx)}
            className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors ${
              selected === idx
                ? "bg-[#437273] text-[#FDFBF7]"
                : "bg-[#EDE7DC] text-[#2E2620]/70 hover:text-[#2E2620]"
            }`}
          >
            {item.tag}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/[0.08] px-3 py-2.5 text-[12.5px] text-[#2E2620]/80">
        <span className="text-[#437273] font-semibold mr-1">{current.tag}</span>
        <span>{current.text}</span>
      </div>

      <div className="rounded-xl bg-[#FDFBF7] border border-[#2E2620]/10 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="px-2 py-0.5 rounded-full bg-[#437273]/12 text-[#437273] text-[10.5px] font-semibold">
              {current.tag.replace("@", "")}
            </span>
            <span className="text-[10.5px] text-[#2E2620]/40">AI 분류 완료</span>
          </div>
          <p className="text-[12.5px] text-[#2E2620] truncate">{current.text}</p>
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
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setFeedback(item.msg)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F3EC] border border-[#2E2620]/[0.08] text-[12px] font-medium text-[#2E2620] hover:border-[#437273]/40 transition-colors text-left"
            >
              <Icon className="w-3.5 h-3.5 text-[#437273] shrink-0" strokeWidth={1.6} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[11.5px] text-[#437273] px-1">{feedback}</p>
    </div>
  );
}

function OgpPreviewCard() {
  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-2.5">
      <div className="text-[12.5px] text-[#2E2620]">
        좋은 아키텍처 정리 글 발견{" "}
        <span className="text-[#437273] underline underline-offset-2">
          https://ideamory.app/guide
        </span>
      </div>
      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/10 p-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#FDFBF7] border border-[#2E2620]/10 flex items-center justify-center shrink-0">
          <Globe className="w-4 h-4 text-[#437273]" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold text-[#2E2620] truncate">
            Ideamory 사용 가이드 — 0.1초 기억 캐시
          </p>
          <p className="text-[11px] text-[#2E2620]/55 truncate">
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
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-[#EDE7DC] p-0.5">
          {(["memo", "search", "ai"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors ${
                mode === item
                  ? "bg-[#2E2620] text-[#FDFBF7]"
                  : "text-[#2E2620]/60 hover:text-[#2E2620]"
              }`}
            >
              {item === "memo" ? "메모" : item === "search" ? "검색" : "AI"}
            </button>
          ))}
        </div>
        <span className="text-[10.5px] font-mono text-[#2E2620]/45">Ctrl+K / Alt+1~3</span>
      </div>
      <div className="rounded-xl bg-[#F7F3EC] border border-[#2E2620]/[0.08] px-3 py-2.5 flex items-center gap-2 text-[12px] text-[#2E2620]/75">
        {mode === "search" && <Search className="w-3.5 h-3.5 text-[#437273] shrink-0" />}
        {mode === "ai" && <Sparkles className="w-3.5 h-3.5 text-[#437273] shrink-0" />}
        <span>{modeDescriptions[mode]}</span>
      </div>
    </div>
  );
}

function AiBriefingPreview() {
  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#437273]">
        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
        <span>AI 단일 브리핑</span>
      </div>
      <p className="text-[12.5px] leading-[19px] text-[#2E2620]/85">
        최근 기록하신 메모에 따르면 다음 주 회의에서는{" "}
        <strong className="font-semibold text-[#2E2620]">BYOK API 키 보안 정책</strong>
        <span className="inline-block ml-1 px-1.5 py-0.2 rounded bg-[#437273]/12 text-[#437273] text-[10.5px] font-semibold">
          [연결 1]
        </span>{" "}
        과 모바일 뷰포트 QA 결과를 우선 공유할 예정입니다.
      </p>
    </div>
  );
}

function ByokMcpSummaryCard() {
  return (
    <div className="bg-[#FDFBF7] border border-[#2E2620]/10 rounded-2xl p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2E2620]">
          <KeyRound className="w-3.5 h-3.5 text-[#437273]" strokeWidth={1.6} />
          <span>설정 ➔ BYOK & MCP 확장</span>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[#437273]/12 text-[#437273] text-[10.5px] font-semibold">
          로컬 전용 저장
        </span>
      </div>
      <p className="text-[12px] leading-[18px] text-[#2E2620]/65">
        개인 Gemini API 키는 DB에 저장하지 않고 브라우저에만 보관하며, 연결 테스트 후 원하는 모델을 직접 선택할 수 있습니다.
      </p>
    </div>
  );
}

/**
 * `/guide` 페이지의 7개 핵심 기능 섹션(V32 인터랙티브 목업 + 실앱 GIF 혼합)을 렌더링합니다.
 */
export function GuideFeatureSections() {
  return (
    <section id="guide-features" className="space-y-6 py-4">
      {GUIDE_FEATURES.map((feature) => (
        <article
          key={feature.id}
          className="bg-[#EDE7DC]/55 border border-[#2E2620]/[0.08] rounded-3xl p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#437273]">
              <span className="font-mono">{feature.number}</span>
              <span className="text-[#2E2620]/25">·</span>
              <span>{feature.eyebrow}</span>
            </div>
            <h2 className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#2E2620]">
              {feature.title}
            </h2>
            <p className="text-[13px] leading-[20.5px] text-[#2E2620]/70">
              {feature.text}
            </p>
          </div>

          {feature.id === "quick-capture" && <DirectivePreview />}
          {feature.id === "action-sheet" && <ActionSheetPreview />}
          {feature.id === "link-preview" && <OgpPreviewCard />}
          {feature.id === "thumb-omnibar" && <OmnibarModePreview />}
          {feature.id === "ai-briefing" && <AiBriefingPreview />}

          {feature.id === "drawer-merge" && (
            <div className="rounded-2xl overflow-hidden border border-[#2E2620]/10 bg-[#FDFBF7]">
              <img
                src="/guide-demos/v32-drawer-capture.gif"
                alt="Ideamory V32 퀵 캡처 및 풀스크린 드로어 시연"
                className="w-full max-w-[320px] mx-auto block"
                loading="lazy"
              />
            </div>
          )}

          {feature.id === "graph-and-extend" && (
            <div className="space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[#2E2620]/10 bg-[#FDFBF7]">
                <img
                  src="/guide-demos/v32-knowledge-graph.gif"
                  alt="Ideamory V32 제텔카스텐 지식망 및 미니맵 시연"
                  className="w-full max-w-[320px] mx-auto block"
                  loading="lazy"
                />
              </div>
              <ByokMcpSummaryCard />
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
