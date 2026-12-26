import { globalStyle, style } from "@vanilla-extract/css";
import * as floating from "../lib/floating-transition.css";

/**
 * Structural styles only. Give the button and panel their look with className / panelClassName.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 * It opens in the browser's top layer (Popover API), above everything else.
 */
export const trigger = style({
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${trigger})`, {
  font: "inherit",
  color: "inherit",
});

export const panel = style({
  vars: {
    [floating.scale]: "0.94",
    [floating.enter]: "220ms",
    // 살짝 튀며 자란다 (예전 spring visualDuration 0.22 · bounce 0.1 에 가깝게)
    [floating.easing]: "cubic-bezier(0.3, 1.2, 0.6, 1)",
  },
  position: "fixed",
  // <dialog> 와 popover 기본값(가운데 놓기·여백) 해제 — 좌표는 인라인 left/top
  inset: "auto",
  margin: 0,
  // position: fixed 라 100% 는 화면 크기
  maxWidth: "calc(100% - 16px)",
  maxHeight: "calc(100% - 16px)",
  overflow: "auto",
  selectors: {
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

globalStyle(`:where(${panel})`, {
  border: 0,
  padding: 12,
  borderRadius: 12,
  background: "Canvas",
  color: "CanvasText",
  boxShadow: "0 8px 24px color-mix(in oklab, CanvasText 18%, transparent)",
});
