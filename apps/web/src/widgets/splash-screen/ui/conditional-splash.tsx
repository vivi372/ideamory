"use client";

import { useEffect } from "react";
import { dismissAndroidNativeSplash } from "@/shared/lib/native-bridge";

/**
 * 0.1초 퀵 캡처 철학에 맞춰 웹 스플래시 오버레이 없이 즉시 입력 화면을 노출하고,
 * Capacitor 네이티브 스플래시만 마운트 즉시 닫아주는 브리지 컴포넌트입니다.
 *
 * @returns 항상 null (시각적 스플래시 오버레이 없음)
 */
export function ConditionalSplash() {
  useEffect(() => {
    dismissAndroidNativeSplash();
  }, []);

  return null;
}
