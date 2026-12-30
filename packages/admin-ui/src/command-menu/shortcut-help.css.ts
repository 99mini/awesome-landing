import { globalStyle, style } from "@vanilla-extract/css";

const line = "1px solid color-mix(in oklab, CanvasText 14%, transparent)";

/** Structural styles; fades in with a CSS transition, at once with reduced motion */
export const root = style({
  margin: "auto",
  padding: 0,
  width: "min(520px, calc(100% - 32px))",
  maxWidth: "none",
  maxHeight: "min(640px, calc(100% - 32px))",
  border: "none",
  overflow: "hidden",
});

globalStyle(`:where(${root})`, {
  border: line,
  borderRadius: 10,
  background: "Canvas",
  color: "CanvasText",
});

globalStyle(root, {
  opacity: 0,
  transition: "opacity 160ms, display 160ms allow-discrete, overlay 160ms allow-discrete",
});
// vanilla-extract 타입에 @starting-style 이 없어 `as never` (Drawer 와 같다)
globalStyle(`${root}[open]`, { opacity: 1, "@starting-style": { opacity: 0 } } as never);

globalStyle(`${root}::backdrop`, {
  background:
    "light-dark(color-mix(in oklab, CanvasText 32%, transparent), color-mix(in oklab, Canvas 72%, transparent))",
});

globalStyle(root, {
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});

export const panel = style({
  display: "flex",
  flexDirection: "column",
  maxHeight: "inherit",
});

export const head = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  borderBlockEnd: line,
});
globalStyle(`:where(${head})`, { padding: "12px 16px" });

export const title = style({ flex: 1, margin: 0, minWidth: 0 });
globalStyle(`:where(${title})`, { fontSize: "1.125em", fontWeight: 600 });

export const close = style({
  flex: "none",
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});
globalStyle(`:where(${close})`, {
  padding: "4px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
});

export const body = style({ overflowY: "auto", display: "grid", gap: 20 });
globalStyle(`:where(${body})`, { padding: 16 });

export const group = style({ display: "grid", gap: 8 });

export const groupTitle = style({ margin: 0 });
globalStyle(`:where(${groupTitle})`, { fontSize: "0.875em", fontWeight: 600 });

export const list = style({ display: "grid", margin: 0 });

export const row = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
  minWidth: 0,
});
globalStyle(`:where(${row})`, { padding: "6px 0", borderBlockEnd: line });
globalStyle(`${row} > dt`, { minWidth: 0, overflowWrap: "break-word" });

export const keys = style({ margin: 0, flex: "none" });

export const kbd = style({ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" });
globalStyle(`:where(${kbd})`, {
  padding: "2px 6px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderBottomWidth: 2,
  borderRadius: 4,
  font: "inherit",
  fontSize: "0.875em",
});
