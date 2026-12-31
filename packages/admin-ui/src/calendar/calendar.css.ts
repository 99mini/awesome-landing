import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Style days with dayClassName and [data-outside] / [data-today] / [data-selected],
 * events with eventClassName and [data-tone]. Defaults sit in :where() so your classes win.
 */
const focusRing = {
  "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const;
const line = "1px solid color-mix(in oklab, CanvasText 14%, transparent)";

// 달력 자신의 너비로 판단한다 (container query) — 좁은 카드 안에서도 같게
export const root = style({ display: "grid", gap: 12, minWidth: 0, containerType: "inline-size" });

export const header = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
});

export const title = style({ margin: 0, fontSize: "1.125em" });

export const nav = style({ display: "flex", gap: 4 });

// 보기 전환 — fieldset 의 기본 테두리 · 여백을 지운다
export const viewSwitch = style({
  display: "flex",
  gap: 4,
  margin: 0,
  padding: 0,
  border: "none",
  minWidth: 0,
});

export const navButton = style({ cursor: "pointer", selectors: focusRing });

globalStyle(`:where(${navButton})`, {
  minWidth: 32,
  padding: "4px 10px",
  font: "inherit",
  color: "inherit",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "Canvas",
});

// 보기 전환에서 고른 쪽
globalStyle(`:where(${navButton}[aria-pressed="true"])`, {
  background: "color-mix(in oklab, CanvasText 12%, Canvas)",
  fontWeight: 600,
});

// 칸 너비를 고르게 — 일정 제목이 길어도 열이 밀리지 않는다
export const grid = style({
  width: "100%",
  tableLayout: "fixed",
  borderCollapse: "collapse",
});

export const weekday = style({ fontWeight: 600, textAlign: "start" });

globalStyle(`:where(${weekday})`, { padding: "4px 6px", fontSize: "0.875em" });

export const day = style({ verticalAlign: "top", minWidth: 0 });

globalStyle(`:where(${day})`, { height: 96, padding: 4, border: line });

// 주 보기: 한 줄이라 칸을 높게
globalStyle(`:where(${grid}[data-view="week"] ${day})`, { height: 240 });

// 이웃 달의 날도 대비를 지킨다 — 흐리게 하지 않고 배경으로 구분
globalStyle(`:where(${day}[data-outside])`, {
  background: "color-mix(in oklab, CanvasText 4%, Canvas)",
});

globalStyle(`:where(${day}[data-selected])`, {
  background: "color-mix(in oklab, CanvasText 10%, Canvas)",
});

export const dayButton = style({
  display: "inline-grid",
  placeItems: "center",
  minWidth: 28,
  minHeight: 28,
  cursor: "pointer",
  fontVariantNumeric: "tabular-nums",
  selectors: { ...focusRing, '&[aria-disabled="true"]': { cursor: "default" } },
});

globalStyle(`:where(${dayButton})`, {
  padding: 0,
  font: "inherit",
  color: "inherit",
  border: 0,
  borderRadius: 999,
  background: "none",
});

// 오늘은 색만이 아니라 테두리로도
globalStyle(`:where(${dayButton}[aria-current="date"])`, { outline: "1px solid currentColor" });

globalStyle(`:where(${dayButton}[aria-pressed="true"])`, { fontWeight: 700 });

globalStyle(`:where(${dayButton}[aria-disabled="true"])`, { textDecoration: "line-through" });

export const events = style({ display: "grid", gap: 2, margin: 0, padding: 0, listStyle: "none" });

export const event = style({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`:where(${event})`, {
  padding: "1px 6px",
  fontSize: "0.8125em",
  borderRadius: 4,
  background: "color-mix(in oklab, CanvasText 8%, Canvas)",
});

// 주 보기는 칸이 넉넉하다 — 제목을 자르지 않고 줄을 바꾼다
globalStyle(`${grid}[data-view="week"] ${event}`, {
  whiteSpace: "normal",
  overflowWrap: "anywhere",
});

export const eventButton = style({
  display: "block",
  width: "100%",
  overflow: "hidden",
  textOverflow: "ellipsis",
  textAlign: "start",
  cursor: "pointer",
  selectors: focusRing,
});

globalStyle(`:where(${eventButton})`, {
  padding: 0,
  font: "inherit",
  color: "inherit",
  border: 0,
  background: "none",
});

export const more = style({ margin: 0 });

globalStyle(`:where(${more})`, { padding: "0 6px", fontSize: "0.8125em" });

export const eventTime = style({ marginInlineEnd: 4, fontVariantNumeric: "tabular-nums" });
globalStyle(`:where(${eventTime})`, { fontWeight: 600 });

// 목록 보기 — 날짜 제목 아래 그날의 일정, 날 사이에 줄
export const agenda = style({ display: "grid", margin: 0, padding: 0, listStyle: "none" });

export const agendaDay = style({ display: "grid", gap: 6, minWidth: 0 });

globalStyle(`:where(${agendaDay})`, {
  padding: "12px 0",
  borderBottom: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
});

export const agendaDate = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: 8,
  margin: 0,
});

globalStyle(`:where(${agendaDate})`, { fontSize: "0.9375em", fontWeight: 600 });

export const agendaToday = style({});

globalStyle(`:where(${agendaToday})`, {
  padding: "0 6px",
  border: "1px solid currentColor",
  borderRadius: 999,
  fontSize: "0.8125em",
  fontWeight: 500,
});

export const agendaEvents = style({
  display: "grid",
  gap: 4,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

// 격자의 일정 모양(event)을 그대로 쓰되 한 줄을 다 쓴다
export const agendaEvent = style({ whiteSpace: "normal", overflowWrap: "break-word" });

export const agendaEmpty = style({ margin: 0 });

globalStyle(`:where(${agendaEmpty})`, {
  padding: "16px 0",
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});

// 좁은 달 보기(560px 이하): 칸이 좁아 "Wi…" 처럼 잘린 글은 읽을 수 없다 — 일정마다 점 하나.
// 24px 누름 영역 가운데 8px 점(배경을 content-box 로 자른다). 글은 크기 0 으로
// 화면에서만 감춰 일정 버튼의 이름은 그대로 읽힌다. 자세한 것은 날을 고르면 보이는 곳(목록 보기 등)에서
const narrow = "(max-width: 560px)";
globalStyle(`${grid}[data-view="month"] ${events}`, {
  "@container": { [narrow]: { display: "flex", flexWrap: "wrap", gap: 0 } },
});
globalStyle(`${grid}[data-view="month"] ${event}`, {
  "@container": {
    [narrow]: {
      width: 24,
      height: 24,
      padding: 8,
      borderRadius: "50%",
      // 일정 색(옅은 바탕)은 점으로는 거의 안 보인다 — 글자색을 섞어 두 테마 모두에서 보이게
      background: "color-mix(in oklab, currentColor 55%, transparent)",
      backgroundClip: "content-box",
      fontSize: 0,
    },
  },
});
globalStyle(`${grid}[data-view="month"] ${event} ${eventButton}`, {
  "@container": { [narrow]: { position: "relative", height: "100%" } },
});
// 누름 영역은 점이 아니라 24px 칸 전체 — 버튼을 바깥 칸만큼 넓힌다
globalStyle(`${grid}[data-view="month"] ${event} ${eventButton}::before`, {
  "@container": { [narrow]: { content: '""', position: "absolute", inset: -8 } },
});
