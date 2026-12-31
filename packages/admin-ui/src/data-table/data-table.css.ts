import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Give it a look with className and the column classes.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
const focusRing = {
  "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const;

const GAP = 12;

// grid 가 아니라 flex — 빈 선택 바의 음수 여백이 간격을 지우게 (grid 트랙은 음수가 되지 않는다)
export const root = style({ display: "flex", flexDirection: "column", gap: GAP, minWidth: 0 });

// 좁은 화면에서는 표만 가로로 스크롤하고, 머리글은 세로 스크롤에 붙어 있다
export const scroller = style({
  overflow: "auto",
  minWidth: 0,
  // 넘칠 때 Tab 으로 들어온다 — 테두리 안쪽에 그려 잘리지 않게
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 } },
});

export const table = style({ width: "100%", borderCollapse: "separate", borderSpacing: 0 });

export const headerCell = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  textAlign: "start",
  whiteSpace: "nowrap",
  selectors: { '&[data-align="end"]': { textAlign: "end" } },
});

export const cell = style({
  selectors: { '&[data-align="end"]': { textAlign: "end", fontVariantNumeric: "tabular-nums" } },
});

globalStyle(`:where(${headerCell}, ${cell})`, {
  padding: "10px 12px",
  // 좁으면 줄바꿈 대신 표가 가로로 스크롤된다 — 긴 글은 열의 cellClassName 으로 풀어 준다
  whiteSpace: "nowrap",
  borderBottom: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
});

globalStyle(`:where(${headerCell})`, { background: "Canvas", fontWeight: 600 });

export const checkCell = style({ width: 1, paddingInline: 12 });

globalStyle(`:where(${checkCell})`, {
  borderBottom: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
});

// 배경색이 아니라 그 위에 덧칠한다 — 고정 열은 불투명한 배경이어야 스크롤되는 칸이 비치지 않는다
globalStyle(`:where(tr[data-selected]) > :where(${cell}, ${checkCell})`, {
  backgroundImage:
    "linear-gradient(color-mix(in oklab, CanvasText 6%, transparent), color-mix(in oklab, CanvasText 6%, transparent))",
});

// 고정 열 — 좌표(inset-inline-*)는 잰 값이라 인라인
globalStyle(`${table} :is(th, td)[data-pin]`, { position: "sticky", zIndex: 1 });
globalStyle(`${table} th[data-pin]`, { zIndex: 2 });
globalStyle(`${table} td:where([data-pin])`, { backgroundColor: "Canvas" });
globalStyle(`${table} :where([data-pin="start"][data-pin-edge])`, {
  boxShadow: "inset -1px 0 color-mix(in oklab, CanvasText 14%, transparent)",
});
globalStyle(`${table} :where([data-pin="end"][data-pin-edge])`, {
  boxShadow: "inset 1px 0 color-mix(in oklab, CanvasText 14%, transparent)",
});

export const checkbox = style({
  display: "block",
  margin: 0,
  cursor: "pointer",
  selectors: { ...focusRing, "&:disabled": { cursor: "default" } },
});

export const sortButton = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: 0,
  border: 0,
  background: "none",
  font: "inherit",
  color: "inherit",
  textAlign: "inherit",
  cursor: "pointer",
  selectors: focusRing,
});

// 정렬하지 않은 열은 가리켰을 때만 방향을 보인다
export const sortMark = style({
  visibility: "hidden",
  selectors: {
    "&[data-direction]": { visibility: "visible" },
    [`${sortButton}:hover &, ${sortButton}:focus-visible &`]: { visibility: "visible" },
  },
});

export const message = style({ textAlign: "center" });

globalStyle(`:where(${message})`, { padding: "32px 12px" });

export const footer = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
});

export const status = style({ margin: 0 });

export const selectionBar = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
  // 고른 것이 없으면 비어 있다 — live region 은 남겨 두고 간격만 없앤다
  selectors: { "&[data-empty]": { marginBlockEnd: -GAP } },
});

export const bulkActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
});

export const pagination = style({ display: "flex", alignItems: "center", gap: 8 });

export const pageStatus = style({ fontVariantNumeric: "tabular-nums" });

export const pageSize = style({ cursor: "pointer", selectors: focusRing });
globalStyle(`:where(${pageSize})`, {
  font: "inherit",
  color: "inherit",
  padding: "4px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "Canvas",
});

export const pageButton = style({
  cursor: "pointer",
  selectors: { ...focusRing, "&:disabled": { cursor: "default" } },
});

globalStyle(`:where(${pageButton})`, {
  font: "inherit",
  color: "inherit",
  padding: "6px 12px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "Canvas",
});

// 행 열기: 칸의 버튼은 글자처럼 보이게(모양은 쓰는 쪽), 행은 눌러 열 수 있다는 커서와 옅은 hover
export const openButton = style({ cursor: "pointer", textAlign: "inherit" });
globalStyle(`:where(${openButton})`, {
  padding: 0,
  border: "none",
  background: "none",
  color: "inherit",
  font: "inherit",
  textDecoration: "underline",
  textUnderlineOffset: 3,
});
globalStyle(`${table} tr[data-openable]`, { cursor: "pointer" });
globalStyle(`:where(${table} tr[data-openable]:hover > td)`, {
  backgroundImage:
    "linear-gradient(color-mix(in oklab, CanvasText 4%, transparent), color-mix(in oklab, CanvasText 4%, transparent))",
});
globalStyle(`:where(${table} tr[aria-current] > td)`, {
  backgroundImage:
    "linear-gradient(color-mix(in oklab, CanvasText 8%, transparent), color-mix(in oklab, CanvasText 8%, transparent))",
});

// 합계 행 — 표 아래에 붙고, 스크롤 상자에 높이를 주면 바닥에 남는다
export const summaryRow = style({});

globalStyle(`${summaryRow} > *`, {
  position: "sticky",
  bottom: 0,
  zIndex: 1,
});

globalStyle(`:where(${summaryRow}) > *`, {
  background: "Canvas",
  fontWeight: 600,
  textAlign: "start",
  borderTop: "2px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderBottom: "none",
});

globalStyle(`:where(${summaryRow}) > [data-align="end"]`, { textAlign: "end" });

// 가로로 스크롤될 때 고정 열의 합계 칸이 옆 합계 칸 위에 오게
globalStyle(`${table} ${summaryRow} > [data-pin]`, { zIndex: 2 });

// 촘촘한 행 — 위아래 여백만 줄인다 (구조 기본값이라 :where, 앱 클래스가 덮을 수 있다)
globalStyle(`:where(${table}[data-density="compact"]) :where(td, tbody th, tfoot th)`, {
  paddingBlock: 4,
});

// 펼치기 버튼 — 칸 안의 작은 버튼, 펼치면 표시가 돌아간다
export const expandButton = style({
  display: "grid",
  placeItems: "center",
  width: 24,
  height: 24,
  padding: 0,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${expandButton})`, {
  border: "none",
  borderRadius: 4,
  background: "none",
  color: "inherit",
});

// ▶ 모양을 테두리로 그린다 — 펼치면 90° (동작 줄이기에서는 바로)
export const expandMark = style({
  width: 7,
  height: 7,
  borderInlineEnd: "2px solid currentColor",
  borderBlockEnd: "2px solid currentColor",
  transform: "rotate(-45deg)",
  transition: "transform 150ms",
  selectors: {
    [`${expandButton}[aria-expanded="true"] &`]: { transform: "rotate(45deg)" },
    "&:dir(rtl)": { transform: "rotate(135deg)" },
  },
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});

export const detailsRow = style({});

export const details = style({ minWidth: 0 });

globalStyle(`:where(${details})`, {
  padding: "12px 16px",
  background: "color-mix(in oklab, CanvasText 4%, transparent)",
  borderBottom: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
});

// 너비를 정한 열 — 줄바꿈하지 않으니 넘치는 글은 말줄임으로 자른다
globalStyle(`${table} :is(th, td)[data-sized]`, { overflow: "hidden", textOverflow: "ellipsis" });

// 열 너비 손잡이 — 머리 칸 끝 가장자리, 눈에 보이는 선은 가운데 2px
export const resizeHandle = style({
  position: "absolute",
  insetBlock: 0,
  insetInlineEnd: 0,
  width: 12,
  cursor: "col-resize",
  touchAction: "none",
  outline: "none",
  selectors: {
    "&::after": {
      content: '""',
      position: "absolute",
      insetBlock: 8,
      insetInlineStart: 5,
      width: 2,
      borderRadius: 1,
      background: "color-mix(in oklab, CanvasText 18%, transparent)",
    },
    "&:hover::after": { background: "color-mix(in oklab, CanvasText 60%, transparent)" },
    "&:focus-visible::after": { insetBlock: 2, background: "currentColor" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 },
  },
});
