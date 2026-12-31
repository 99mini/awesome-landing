import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles only; defaults in :where() so your classes win */
export const root = style({ display: "grid", gap: 16 });

export const section = style({ display: "grid", gap: 4 });

export const heading = style({ margin: 0 });

globalStyle(`:where(${heading})`, { padding: "0 8px", fontSize: "0.875em", fontWeight: 600 });

export const list = style({ display: "grid", gap: 2, margin: 0, padding: 0, listStyle: "none" });

export const link = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  minWidth: 0,
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 } },
});

globalStyle(`:where(${link})`, {
  padding: "6px 8px",
  borderRadius: 6,
  color: "inherit",
  textDecoration: "none",
});

// 현재 페이지는 색만이 아니라 굵기로도 드러낸다
globalStyle(`:where(${link}[aria-current="page"])`, {
  fontWeight: 600,
  background: "color-mix(in oklab, CanvasText 8%, transparent)",
});

globalStyle(`:where(${link}:hover)`, {
  background: "color-mix(in oklab, CanvasText 6%, transparent)",
});

export const icon = style({ display: "inline-flex", flex: "none" });

export const label = style({ flex: 1, minWidth: 0, overflowWrap: "break-word" });

export const badge = style({ flex: "none", fontVariantNumeric: "tabular-nums" });

// 아이콘이 없는 항목의 첫 글자 — 접힌 사이드바에서만 보인다
export const initial = style({
  display: "none",
  flex: "none",
  width: "1.5em",
  textAlign: "center",
  fontWeight: 600,
});

// 접힌 사이드바(AdminShell 의 data-sidebar-collapsed, 넓은 화면): 아이콘만, 이름·묶음 제목·배지는 화면에서만 감춘다
const collapsed = "[data-sidebar-collapsed]";
const wide = "screen and (min-width: 960px)";
const hidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;
globalStyle(`${collapsed} :is(${label}, ${heading}, ${badge})`, { "@media": { [wide]: hidden } });
globalStyle(`${collapsed} ${initial}`, { "@media": { [wide]: { display: "inline-block" } } });
globalStyle(`${collapsed} ${link}`, { "@media": { [wide]: { justifyContent: "center" } } });

// 접힌 사이드바에서 배지가 있는 항목 — 숫자 대신 아이콘 귀퉁이의 점 (숫자는 링크 이름으로 읽힌다)
globalStyle(`${collapsed} ${link}:has(${badge})`, {
  "@media": { [wide]: { position: "relative" } },
});
globalStyle(`${collapsed} ${link}:has(${badge})::after`, {
  "@media": {
    [wide]: {
      content: '""',
      position: "absolute",
      insetBlockStart: 4,
      insetInlineEnd: 4,
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: "currentColor",
    },
  },
});

// 접힌 사이드바: 마우스를 올리거나 키보드로 포커스하면 감춘 이름이 아이콘 옆 풍선으로 보인다
globalStyle(`${collapsed} ${link}`, { "@media": { [wide]: { position: "relative" } } });
globalStyle(`${collapsed} ${link}:is(:hover, :focus-visible) ${label}`, {
  "@media": {
    [wide]: {
      insetInlineStart: "calc(100% + 8px)",
      insetBlockStart: "50%",
      transform: "translateY(-50%)",
      width: "auto",
      height: "auto",
      overflow: "visible",
      clipPath: "none",
      zIndex: 3,
      padding: "4px 8px",
      borderRadius: 6,
      border: "1px solid color-mix(in oklab, CanvasText 20%, transparent)",
      background: "Canvas",
      color: "CanvasText",
      fontWeight: 500,
      pointerEvents: "none",
    },
  },
});
