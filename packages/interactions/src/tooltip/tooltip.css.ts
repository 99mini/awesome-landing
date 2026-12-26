import { globalStyle, style } from "@vanilla-extract/css";
import { floatingTransition } from "../lib/floating-transition";

/**
 * Structural styles only. Give the bubble its look with className.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 * It opens in the browser's top layer (Popover API), above everything else.
 */
export const anchor = style({ display: "contents" });

const motion = floatingTransition({
  scale: 0.96,
  enter: "140ms",
  exit: "140ms",
  easing: "ease-out",
});

export const tip = style({
  ...motion.rule,
  position: "fixed",
  // popover 기본값(가운데 놓기·테두리·여백) 해제 — 좌표는 인라인 left/top
  inset: "auto",
  margin: 0,
  overflow: "visible",
  // position: fixed 라 100% 는 화면 폭
  maxWidth: "min(280px, calc(100% - 16px))",
  width: "max-content",
  selectors: motion.selectors,
});

/** App-level reduced motion (MotionConfig) — declared after tip so it wins */
export const still = style({ transition: "none" });

globalStyle(`:where(${tip})`, {
  padding: "8px 12px",
  borderRadius: 6,
  background: "CanvasText",
  color: "Canvas",
  fontSize: "0.85rem",
  lineHeight: 1.4,
});
