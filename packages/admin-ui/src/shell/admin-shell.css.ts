import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Defaults are wrapped in :where() for zero specificity, so classes you pass win.
 */
const focusRing = {
  "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const;

const line = "1px solid color-mix(in oklab, CanvasText 14%, transparent)";
// 사이드바가 늘 보이는 폭 — 좁은 노트북(1024px)에서도 펼쳐 둔다
const wide = "screen and (min-width: 960px)";

export const root = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateAreas: '"header" "sidebar" "main"',
  minHeight: "100dvh",
  "@media": {
    [wide]: {
      gridTemplateColumns: "var(--admin-sidebar-width, 240px) minmax(0, 1fr)",
      gridTemplateRows: "auto 1fr",
      gridTemplateAreas: '"header header" "sidebar main"',
    },
  },
});

export const skipLink = style({
  position: "absolute",
  insetInlineStart: 8,
  insetBlockStart: 8,
  zIndex: 10,
  transform: "translateY(-200%)",
  selectors: { "&:focus": { transform: "none" }, ...focusRing },
});

globalStyle(`:where(${skipLink})`, {
  padding: "8px 12px",
  background: "Canvas",
  color: "CanvasText",
});

export const header = style({
  gridArea: "header",
  display: "flex",
  alignItems: "center",
  gap: 12,
  minWidth: 0,
});

globalStyle(`:where(${header})`, { padding: "10px 16px", borderBottom: line });

export const headerEnd = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginInlineStart: "auto",
  minWidth: 0,
});

export const menuButton = style({
  cursor: "pointer",
  selectors: focusRing,
  "@media": { [wide]: { display: "none" } },
});

globalStyle(`:where(${menuButton})`, {
  font: "inherit",
  color: "inherit",
  padding: "6px 12px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "Canvas",
});

export const sidebar = style({
  gridArea: "sidebar",
  display: "none",
  minWidth: 0,
  selectors: { "&[data-open]": { display: "block" } },
  "@media": {
    // 넓으면 늘 보이고, 본문을 내려도 화면에 남는다
    [wide]: {
      display: "block",
      position: "sticky",
      top: 0,
      alignSelf: "start",
      maxHeight: "100dvh",
      overflowY: "auto",
    },
  },
});

globalStyle(`:where(${sidebar})`, { padding: 12, borderBottom: line });
globalStyle(`:where(${sidebar})`, {
  "@media": { [wide]: { borderBottom: 0, borderInlineEnd: line } },
});

export const main = style({
  gridArea: "main",
  minWidth: 0,
  selectors: { "&:focus": { outline: "none" } },
});

globalStyle(`:where(${main})`, { padding: 24 });

// 접힌 사이드바(넓은 화면) — 아이콘 줄만 남긴다. 너비는 --admin-sidebar-collapsed-width 로 바꾼다
globalStyle(`${root}[data-sidebar-collapsed]`, {
  "@media": {
    [wide]: {
      gridTemplateColumns: "var(--admin-sidebar-collapsed-width, 64px) minmax(0, 1fr)",
    },
  },
});

export const collapseButton = style({
  display: "none",
  alignItems: "center",
  gap: 8,
  width: "100%",
  cursor: "pointer",
  selectors: focusRing,
  "@media": { [wide]: { display: "flex" } },
});

globalStyle(`:where(${collapseButton})`, {
  marginBlockStart: 16,
  padding: "6px 8px",
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  fontSize: "0.875em",
});

// 접기 방향 표시 — 글 방향의 시작 쪽을 가리키는 꺾쇠, 접히면 뒤집는다
export const collapseMark = style({
  flex: "none",
  width: 7,
  height: 7,
  marginInline: 4,
  borderInlineStart: "2px solid currentColor",
  borderBlockEnd: "2px solid currentColor",
  transform: "rotate(45deg)",
  selectors: {
    [`${root}[data-sidebar-collapsed] &`]: { transform: "rotate(-135deg)" },
    ":dir(rtl) &": { transform: "rotate(-135deg)" },
    [`:dir(rtl) ${root}[data-sidebar-collapsed] &`]: { transform: "rotate(45deg)" },
  },
});

export const collapseText = style({ minWidth: 0 });

// 접혔을 때 버튼 글은 화면에서만 감춘다 — 이름은 그대로 읽힌다
globalStyle(`${root}[data-sidebar-collapsed] ${collapseText}`, {
  "@media": {
    [wide]: {
      position: "absolute",
      width: 1,
      height: 1,
      overflow: "hidden",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
    },
  },
});

// 접힌 사이드바는 스크롤 상자가 아니다 — 링크 이름 풍선(AdminNav)이 본문 위로 나오게 (아이콘 줄은 짧다)
globalStyle(`${root}[data-sidebar-collapsed] ${sidebar}`, {
  "@media": { [wide]: { overflowY: "visible", zIndex: 2 } },
});
