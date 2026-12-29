"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  FileText,
  Key,
  RotateCcw,
  Shield,
  User,
  UserCheck,
} from "lucide-react";
import {
  useByokMcpMockStore,
} from "@/features/byok-mcp-mock";
import type { MockAuthProvider } from "@/shared/api/mock";

const ICON_STROKE = 1.25;

const BYOK_MODELS = [
  {
    id: "gemini-2.5-flash",
    label: "gemini-2.5-flash",
    badge: "권장",
    desc: "빠른 응답과 균형 잡힌 요약",
  },
  {
    id: "gemini-2.5-pro",
    label: "gemini-2.5-pro",
    badge: "고성능",
    desc: "깊은 문맥 추론과 정교한 답변",
  },
  {
    id: "gemini-2.0-flash-lite",
    label: "gemini-2.0-flash-lite",
    badge: "경량",
    desc: "가볍고 비용 효율적인 분류",
  },
];

export interface SettingsViewProps {
  authProvider: MockAuthProvider;
  onOpenAuthSheet: () => void;
  onRequestGuestReset: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onNavigateGuide: () => void;
  showToast: (msg: string) => void;
}

/**
 * 1-Depth 전용 설정 뷰(계정 및 데이터 백업 · MCP 키 관리 · BYOK AI 엔진 · 사용 가이드)입니다.
 * `[사용 가이드 보기]`는 기존 `/guide` 라우트로 이동합니다.
 */
export function SettingsView({
  authProvider,
  onOpenAuthSheet,
  onRequestGuestReset,
  onOpenTerms,
  onOpenPrivacy,
  onNavigateGuide,
  showToast,
}: SettingsViewProps) {
  const mcp = useByokMcpMockStore((s) => s.mcp);
  const byok = useByokMcpMockStore((s) => s.byok);
  const updateMcp = useByokMcpMockStore((s) => s.updateMcp);
  const updateByok = useByokMcpMockStore((s) => s.updateByok);
  const issueMcpKey = useByokMcpMockStore((s) => s.issueMcpKey);
  const revokeMcpKey = useByokMcpMockStore((s) => s.revokeMcpKey);
  const testByokConnection = useByokMcpMockStore((s) => s.testByokConnection);
  const restoreDefaultByok = useByokMcpMockStore((s) => s.restoreDefaultByok);

  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const modelDropdownRef = useRef<HTMLDivElement | null>(null);

  const selectedModelMeta =
    BYOK_MODELS.find((m) => m.id === byok.model) || BYOK_MODELS[0];

  useEffect(() => {
    if (!modelMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        modelDropdownRef.current &&
        !modelDropdownRef.current.contains(e.target as Node)
      ) {
        setModelMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [modelMenuOpen]);

  const handleIssueMcpKey = () => {
    issueMcpKey();
    showToast("새 API 키가 발급되었습니다. 지금 복사해 두세요.");
  };

  const handleCopyMcpKey = () => {
    if (!mcp.revealedKey) return;
    try {
      navigator.clipboard?.writeText(mcp.revealedKey);
    } catch {
      // ignore
    }
    showToast("API 키를 클립보드에 복사했습니다.");
  };

  return (
    <main className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full space-y-7 pb-16">
      {/* 1. 계정 및 데이터 백업 */}
      <section className="space-y-2.5">
        <h2 className="font-editorial text-[13px] font-semibold text-[#2E2620]/60">
          계정 및 데이터 백업
        </h2>
        <div className="bg-[#EDE7DC]/70 rounded-2xl p-4 space-y-3.5">
          <div>
            <div className="text-[13.5px] font-semibold text-[#2E2620] flex items-center gap-1.5">
              {authProvider === "guest" ? (
                <User
                  className="w-4 h-4 text-[#2E2620]/60"
                  strokeWidth={ICON_STROKE}
                />
              ) : (
                <UserCheck
                  className="w-4 h-4 text-[#437273]"
                  strokeWidth={ICON_STROKE}
                />
              )}
              {authProvider === "guest"
                ? "게스트 모드 · 기기 보관 중"
                : authProvider === "kakao"
                  ? "카카오 연동됨"
                  : authProvider === "google"
                    ? "Google 연동됨"
                    : "GitHub 연동됨"}
            </div>
            <p className="text-[12px] text-[#2E2620]/55 mt-0.5">
              프로필 사진과 이메일 없이 기록만 안전하게 동기화합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAuthSheet}
            className="tactile-card tactile-press w-full py-2.5 rounded-xl text-[13px] font-medium text-[#2E2620] flex items-center justify-center gap-1.5"
          >
            {authProvider === "guest" ? "데이터 백업 및 연동" : "연동 관리"}
          </button>

          <div className="pt-1 flex items-center justify-between text-[12px] text-[#2E2620]/60 border-t border-[#2E2620]/[0.07]">
            <button
              type="button"
              onClick={onOpenTerms}
              className="inline-flex items-center gap-1 hover:text-[#2E2620] pt-1.5"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              서비스 이용약관
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="inline-flex items-center gap-1 hover:text-[#2E2620] pt-1.5"
            >
              <Shield className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              개인정보 처리방침
            </button>
          </div>
        </div>

        {authProvider === "guest" && (
          <button
            type="button"
            onClick={onRequestGuestReset}
            className="w-full bg-[#B54A3E]/10 hover:bg-[#B54A3E]/15 rounded-2xl px-4 py-3 flex items-center justify-between text-[13px] font-medium text-[#B54A3E] transition-colors"
          >
            <span className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4" strokeWidth={ICON_STROKE} />
              게스트 데이터 초기화
            </span>
            <ChevronRight
              className="w-4 h-4 opacity-50"
              strokeWidth={ICON_STROKE}
            />
          </button>
        )}
      </section>

      {/* 2. AI 에이전트 연동 (MCP 키 관리) */}
      <section className="space-y-2.5">
        <h2 className="font-editorial text-[13px] font-semibold text-[#2E2620]/60">
          AI 에이전트 연동 (MCP 키 관리)
        </h2>
        <div className="bg-[#EDE7DC]/70 rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center gap-4 text-[12.5px] text-[#2E2620]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mcp.read}
                onChange={(e) =>
                  updateMcp((p) => ({ ...p, read: e.target.checked }))
                }
                className="accent-[#437273] rounded"
              />
              <span>읽기 (READ)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mcp.write}
                onChange={(e) =>
                  updateMcp((p) => ({ ...p, write: e.target.checked }))
                }
                className="accent-[#437273] rounded"
              />
              <span>쓰기 (WRITE)</span>
            </label>
          </div>

          {mcp.write && (
            <div className="space-y-1">
              <label className="text-[11.5px] text-[#2E2620]/60">
                캡처 고정 카테고리
              </label>
              <input
                type="text"
                value={mcp.captureCategory}
                onChange={(e) =>
                  updateMcp((p) => ({ ...p, captureCategory: e.target.value }))
                }
                placeholder="예: 아이디어"
                className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] text-[12.5px] text-[#2E2620] focus:outline-none"
              />
            </div>
          )}

          {mcp.revealedKey && (
            <div className="bg-[#E6EFEF] rounded-xl p-3 space-y-2">
              <div className="text-[11px] font-medium text-[#437273]">
                이 키는 지금 한 번만 전체 표시됩니다.
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-[11.5px] text-[#2E2620] truncate font-mono">
                  {mcp.revealedKey}
                </code>
                <button
                  type="button"
                  onClick={handleCopyMcpKey}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDFBF7] text-[11.5px] font-medium text-[#2E2620]"
                >
                  <Copy className="w-3 h-3" strokeWidth={ICON_STROKE} />
                  복사
                </button>
              </div>
            </div>
          )}

          {mcp.active ? (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-[12px] bg-[#FDFBF7]/80 rounded-xl px-3 py-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#437273]">
                  <Key className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
                  활성 키
                </span>
                <code className="text-[11.5px] text-[#2E2620]/70 font-mono">
                  {mcp.maskedKey}
                </code>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleIssueMcpKey}
                  className="py-2 rounded-xl bg-[#FDFBF7] hover:bg-[#F3EEE6] text-[12px] font-medium text-[#2E2620] transition-colors"
                >
                  키 재발급
                </button>
                <button
                  type="button"
                  onClick={() => {
                    revokeMcpKey();
                    showToast("MCP 연동을 해제했습니다.");
                  }}
                  className="py-2 rounded-xl bg-[#B54A3E]/10 hover:bg-[#B54A3E]/15 text-[12px] font-medium text-[#B54A3E] transition-colors"
                >
                  연동 해제
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleIssueMcpKey}
              className="tactile-card tactile-press w-full py-2.5 rounded-xl text-[12.5px] font-medium text-[#2E2620] flex items-center justify-center gap-1.5"
            >
              <Key
                className="w-3.5 h-3.5 text-[#2E2620]/70"
                strokeWidth={ICON_STROKE}
              />
              새 API 키 생성
            </button>
          )}
        </div>
      </section>

      {/* 3. AI 엔진 설정 (BYOK API 키 · 모델) */}
      <section className="space-y-2.5">
        <h2 className="font-editorial text-[13px] font-semibold text-[#2E2620]/60">
          AI 엔진 설정 (BYOK API 키 · 모델)
        </h2>
        <div className="bg-[#EDE7DC]/70 rounded-2xl p-4 space-y-3">
          <div className="space-y-1.5">
            <label className="text-[11.5px] text-[#2E2620]/60 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" strokeWidth={ICON_STROKE} />
              Google Gemini API Key
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={byok.apiKey}
                onChange={(e) =>
                  updateByok((p) => ({
                    ...p,
                    apiKey: e.target.value,
                    verified: false,
                  }))
                }
                placeholder="AIzaSy..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FDFBF7] text-[12.5px] text-[#2E2620] placeholder:text-[#2E2620]/35 focus:outline-none"
              />
              <button
                type="button"
                disabled={!byok.apiKey.trim() || byok.testing}
                onClick={() =>
                  testByokConnection(() =>
                    showToast(
                      "연결 테스트를 통과했습니다. 모델을 선택해 저장하세요.",
                    ),
                  )
                }
                className="shrink-0 px-3 py-2 rounded-xl bg-[#FDFBF7] hover:bg-[#F3EEE6] disabled:opacity-45 text-[12px] font-medium text-[#2E2620] transition-colors"
              >
                {byok.testing ? "확인 중..." : "연결 테스트"}
              </button>
            </div>
          </div>

          {byok.verified && (
            <div className="space-y-2.5 pt-1 animate-memo-in">
              <div className="space-y-1 relative" ref={modelDropdownRef}>
                <label className="text-[11.5px] text-[#437273] font-medium">
                  응답 모델 선택
                </label>
                <button
                  type="button"
                  onClick={() => setModelMenuOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={modelMenuOpen}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#2E2620]/10 hover:border-[#2E2620]/20 text-[12.5px] text-[#2E2620] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="font-medium truncate">
                      {selectedModelMeta.label}
                    </span>
                    <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#EDE7DC] text-[10.5px] font-medium text-[#2E2620]/70">
                      {selectedModelMeta.badge}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#2E2620]/50 shrink-0 transition-transform duration-200 ${
                      modelMenuOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={ICON_STROKE}
                  />
                </button>

                {modelMenuOpen && (
                  <div
                    role="listbox"
                    className="tactile-card absolute left-0 right-0 mt-1.5 z-30 rounded-xl p-1.5 space-y-0.5 animate-modal-in"
                  >
                    {BYOK_MODELS.map((opt) => {
                      const active = opt.id === byok.model;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            updateByok((p) => ({ ...p, model: opt.id }));
                            setModelMenuOpen(false);
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? "bg-[#E6EFEF]/80 text-[#2E2620]"
                              : "hover:bg-[#EDE7DC]/70 text-[#2E2620]/85"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[12.5px] font-medium truncate">
                                {opt.label}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#EDE7DC] text-[10px] font-medium text-[#2E2620]/65">
                                {opt.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#2E2620]/50 mt-0.5 truncate">
                              {opt.desc}
                            </p>
                          </div>
                          {active && (
                            <Check
                              className="w-3.5 h-3.5 text-[#437273] shrink-0"
                              strokeWidth={1.8}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  updateByok((p) => ({ ...p, saved: true }));
                  showToast(`커스텀 모델(${byok.model})이 저장되었습니다.`);
                }}
                className="tactile-card tactile-press w-full py-2 rounded-xl text-[12.5px] font-semibold text-[#437273]"
              >
                저장
              </button>
            </div>
          )}

          {byok.saved && (
            <div className="pt-2 border-t border-[#2E2620]/[0.07] flex items-center justify-between text-[12px]">
              <span className="text-[#437273] font-medium">
                적용 중: {byok.model}
              </span>
              <button
                type="button"
                onClick={() => {
                  restoreDefaultByok();
                  showToast("기본 AI 설정으로 복원했습니다.");
                }}
                className="text-[#2E2620]/60 hover:text-[#2E2620] underline underline-offset-2"
              >
                기본 설정으로 복원
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. 사용 가이드 (/guide 라우트 연결) */}
      <section className="space-y-2.5">
        <h2 className="font-editorial text-[13px] font-semibold text-[#2E2620]/60">
          사용 가이드
        </h2>
        <button
          type="button"
          onClick={onNavigateGuide}
          className="w-full bg-[#EDE7DC]/70 hover:bg-[#EDE7DC] rounded-2xl px-4 py-3.5 flex items-center justify-between text-[13px] font-medium text-[#2E2620] transition-colors"
        >
          <span className="flex items-center gap-2">
            <BookOpen
              className="w-4 h-4 text-[#2E2620]/60"
              strokeWidth={ICON_STROKE}
            />
            사용 가이드 보기
          </span>
          <ChevronRight
            className="w-4 h-4 text-[#2E2620]/40"
            strokeWidth={ICON_STROKE}
          />
        </button>
      </section>
    </main>
  );
}
