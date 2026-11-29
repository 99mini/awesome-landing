import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features.ts").then((mod) => mod.default);

/**
 * The interactions use the lightweight `m.*` components instead of `motion.*`; this provider loads the
 * animation features after the first paint and attaches them. Wrap the root of your app once.
 * Outside the provider, `m.*` renders static elements (no animation).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}
