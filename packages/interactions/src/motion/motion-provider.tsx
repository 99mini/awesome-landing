import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

export interface MotionProviderProps {
  /** The app or the part of it that uses the interactions */
  children: ReactNode;
  /**
   * `"always"` reduces motion in every interaction regardless of the OS setting (for an in-app
   * "reduce motion" option). Same as wrapping the app in `<MotionConfig reducedMotion="always">`.
   * Left out, the OS setting (`prefers-reduced-motion`) decides.
   */
  reducedMotion?: "user" | "always";
}

/**
 * The interactions use the lightweight `m.*` components instead of `motion.*`; this provider loads the
 * animation features after the first paint and attaches them. Wrap the root of your app once.
 * Outside the provider, `m.*` renders static elements (no animation).
 */
export function MotionProvider({ children, reducedMotion }: MotionProviderProps) {
  const lazy = <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
  // 주지 않으면 MotionConfig 를 두지 않는다 — 바깥에서 앱이 둔 MotionConfig 를 덮지 않게
  if (reducedMotion === undefined) return lazy;
  return <MotionConfig reducedMotion={reducedMotion}>{lazy}</MotionConfig>;
}
