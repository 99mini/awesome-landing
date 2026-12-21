// oxlint-disable-next-line no-restricted-imports -- 여기서만 감싼다
import { MotionConfigContext, useReducedMotion } from "motion/react";
import { useContext } from "react";

// 동작 줄이기: OS 설정(prefers-reduced-motion) 또는 앱의 <MotionConfig reducedMotion="always">.
// Motion 의 useReducedMotion 은 OS 만 보고, useReducedMotionConfig 는 MotionConfig 가 없을 때의 기본값이
// "never" 라 OS 설정까지 끈다 — 그래서 "always" 만 더한다 (없을 때와 명시한 "never" 는 구분할 수 없다).
// 컴포넌트는 이것만 쓴다 (oxlint no-restricted-imports).
export function useReduceMotion(): boolean {
  const system = useReducedMotion() ?? false;
  const { reducedMotion } = useContext(MotionConfigContext);
  return reducedMotion === "always" || system;
}
