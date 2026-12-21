import { useCallback, useId } from "react";
import { flushSync } from "react-dom";
import { useReduceMotion } from "../lib/reduced-motion";

/**
 * Wraps a state change in the browser's View Transitions API.
 * The browser captures the screen before and after, and morphs elements sharing a `view-transition-name`.
 * Without the API (older browsers) or with reduced motion, it just changes.
 */
export function useViewTransition(duration = 0.35) {
  const reduce = useReduceMotion();
  return useCallback(
    (update: () => void) => {
      if (reduce || typeof document === "undefined" || !document.startViewTransition) {
        update();
        return;
      }
      document.documentElement.style.setProperty("--vt-duration", `${duration}s`);
      // React 가 DOM 을 바꾼 뒤의 화면을 찍어야 하므로 flushSync 로 동기 반영
      document.startViewTransition(() => flushSync(update));
    },
    [reduce, duration],
  );
}

/**
 * A view-transition-name unique to this instance.
 * Two equal names on one screen make the transition fail (e.g. the same demo in a card and a modal), so useId tells them apart.
 */
export function useTransitionName() {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  return useCallback((key: string) => `vt-${id}-${key.replace(/[^a-zA-Z0-9-]/g, "")}`, [id]);
}
