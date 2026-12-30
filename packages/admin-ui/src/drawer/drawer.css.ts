import { globalStyle, style } from "@vanilla-extract/css";

const line = "1px solid color-mix(in oklab, CanvasText 14%, transparent)";

/**
 * Structural styles; the panel slides in with a CSS transition (no Motion) and appears at once
 * when reduced motion is on.
 */
export const root = style({
  position: "fixed",
  insetBlock: 0,
  insetInlineStart: "auto",
  insetInlineEnd: 0,
  margin: 0,
  padding: 0,
  width: "min(480px, calc(100% - 32px))",
  height: "100%",
  maxWidth: "none",
  maxHeight: "none",
  border: "none",
  overflow: "hidden",
  selectors: {
    '&[data-side="start"]': { insetInlineStart: 0, insetInlineEnd: "auto" },
    '&[data-size="large"]': { width: "min(720px, calc(100% - 32px))" },
  },
});

globalStyle(`:where(${root})`, {
  borderInlineStart: line,
  background: "Canvas",
  color: "CanvasText",
});
globalStyle(`:where(${root}[data-side="start"])`, {
  borderInlineStart: "none",
  borderInlineEnd: line,
});

// vanilla-extract 의 타입에는 @starting-style 이 아직 없어 `as never` 로 넘긴다 (출력은 올바른 @starting-style 블록)
// 닫힌 자리: 화면 밖. 열리면 제자리로 미끄러진다 (닫을 때도 — display · overlay 를 늦춰 끝까지 보이게)
const away = { end: "100% 0", start: "-100% 0" };
globalStyle(root, {
  translate: away.end,
  transition:
    "translate 220ms cubic-bezier(0.2, 0, 0, 1), display 220ms allow-discrete, overlay 220ms allow-discrete",
});
globalStyle(`${root}[data-side="start"]`, { translate: away.start });
globalStyle(`${root}:dir(rtl)`, { translate: away.start });
globalStyle(`${root}[data-side="start"]:dir(rtl)`, { translate: away.end });
globalStyle(`${root}[open]`, {
  translate: "0 0",
  "@starting-style": { translate: away.end },
} as never);
globalStyle(`${root}[open][data-side="start"]`, {
  "@starting-style": { translate: away.start },
} as never);

globalStyle(`${root}::backdrop`, {
  // 라이트는 글자색(검정)을 옅게, 다크는 배경색(검정에 가까움)을 진하게 — 다크에서 흰 막처럼 밝아지지 않게
  background:
    "light-dark(color-mix(in oklab, CanvasText 32%, transparent), color-mix(in oklab, Canvas 72%, transparent))",
  opacity: 0,
  transition: "opacity 220ms, display 220ms allow-discrete, overlay 220ms allow-discrete",
});
globalStyle(`${root}[open]::backdrop`, {
  opacity: 1,
  "@starting-style": { opacity: 0 },
} as never);

globalStyle(`${root}, ${root}::backdrop`, {
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});

// 열려 있는 동안 뒤 페이지는 스크롤되지 않는다
globalStyle(`:root:has(${root}[open])`, { overflow: "hidden" });

export const panel = style({ display: "flex", flexDirection: "column", height: "100%" });

export const head = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 12,
  borderBlockEnd: line,
});
globalStyle(`:where(${head})`, { padding: 16 });

export const heading = style({ display: "grid", gap: 4, flex: 1, minWidth: 0 });

export const title = style({ margin: 0, overflowWrap: "break-word" });
globalStyle(`:where(${title})`, { fontSize: "1.25em", fontWeight: 600 });

export const description = style({ margin: 0 });

export const close = style({ flex: "none", cursor: "pointer" });
globalStyle(`:where(${close})`, {
  padding: "4px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
});

export const body = style({ flex: 1, minHeight: 0, overflowY: "auto" });
globalStyle(`:where(${body})`, { padding: 16 });

export const footer = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: 8,
  borderBlockStart: line,
});
globalStyle(`:where(${footer})`, { padding: 16 });
