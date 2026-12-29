/**
 * 옴니바 3D 드럼 모드 전환 및 카테고리 병합 시 촉각·청각 피드백(진동 + WebAudio 틱)을 재생합니다.
 * 브라우저 정책상 사용자 제스처 컨텍스트 외부에서 차단될 수 있으므로 예외를 안전하게 무시합니다.
 *
 * @param audioCtxRef 재사용할 WebAudio `AudioContext` 참조
 */
export function triggerMechanicalTick(
  audioCtxRef: { current: AudioContext | null },
): void {
  try {
    if (typeof window !== "undefined") {
      const hapticBridge = (
        window as unknown as {
          AndroidHapticBridge?: { triggerTick?: () => void };
        }
      ).AndroidHapticBridge;
      if (typeof hapticBridge?.triggerTick === "function") {
        hapticBridge.triggerTick();
      } else if (
        typeof navigator !== "undefined" &&
        typeof navigator.vibrate === "function"
      ) {
        navigator.vibrate(18);
      }
    }
  } catch {
    // 진동 미지원 환경 무시
  }

  try {
    if (typeof window === "undefined") {
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1120, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.012);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.014);
  } catch {
    // WebAudio 초기화 실패 무시
  }
}
