import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles; fades and scales in with a CSS transition, at once with reduced motion */
export const root = style({
  margin: "auto",
  padding: 0,
  width: "min(440px, calc(100% - 32px))",
  maxWidth: "none",
  border: "none",
  overflowWrap: "break-word",
});

globalStyle(`:where(${root})`, {
  border: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
  borderRadius: 10,
  background: "Canvas",
  color: "CanvasText",
});

// vanilla-extract 타입에 @starting-style 이 없어 `as never` (Drawer 와 같다)
globalStyle(root, {
  opacity: 0,
  scale: "0.96",
  transition:
    "opacity 160ms, scale 160ms cubic-bezier(0.2, 0, 0, 1), display 160ms allow-discrete, overlay 160ms allow-discrete",
});
globalStyle(`${root}[open]`, {
  opacity: 1,
  scale: "1",
  "@starting-style": { opacity: 0, scale: "0.96" },
} as never);

globalStyle(`${root}::backdrop`, {
  // 라이트는 글자색(검정)을 옅게, 다크는 배경색(검정에 가까움)을 진하게 — 다크에서 흰 막처럼 밝아지지 않게
  background:
    "light-dark(color-mix(in oklab, CanvasText 32%, transparent), color-mix(in oklab, Canvas 72%, transparent))",
  opacity: 0,
  transition: "opacity 160ms, display 160ms allow-discrete, overlay 160ms allow-discrete",
});
globalStyle(`${root}[open]::backdrop`, {
  opacity: 1,
  "@starting-style": { opacity: 0 },
} as never);

globalStyle(`${root}, ${root}::backdrop`, {
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});

globalStyle(`:root:has(${root}[open])`, { overflow: "hidden" });

export const panel = style({ display: "grid", gap: 12, margin: 0 });
globalStyle(`:where(${panel})`, { padding: 20 });

export const title = style({ margin: 0, minWidth: 0 });
globalStyle(`:where(${title})`, { fontSize: "1.125em", fontWeight: 600 });

export const description = style({ minWidth: 0 });
globalStyle(`:where(${description}) > :where(p)`, { margin: 0 });

export const confirmation = style({ display: "grid", gap: 6 });

export const input = style({ minWidth: 0 });
globalStyle(`:where(${input})`, {
  padding: "6px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 32%, transparent)",
  borderRadius: 6,
  background: "Canvas",
  color: "inherit",
  font: "inherit",
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: 8,
  marginTop: 8,
});

export const button = style({
  cursor: "pointer",
  selectors: {
    "&:disabled, &[aria-disabled='true']": { cursor: "not-allowed" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});
globalStyle(`:where(${button})`, {
  padding: "6px 12px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
});
globalStyle(`:where(${button}[data-tone="danger"])`, {
  borderColor: "var(--status-danger, #d03b3b)",
});
globalStyle(`:where(${button}:disabled)`, { opacity: 0.6 });
