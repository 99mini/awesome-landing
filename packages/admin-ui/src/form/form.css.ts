import { globalStyle, style } from "@vanilla-extract/css";

// 상태 색은 StatusBadge 와 같은 변수 — StatusBadge 를 쓰지 않는 앱에서도 보이게 기본값을 둔다
const danger = "var(--status-danger, #d03b3b)";

export const field = style({ display: "grid", gap: 6, minWidth: 0 });

export const label = style({ overflowWrap: "break-word", minWidth: 0 });

globalStyle(`:where(${label})`, { fontWeight: 600 });

// 별표는 장식 — 스크린 리더는 숨긴 "(required)" 와 입력의 required 를 읽는다
export const requiredMark = style({});

globalStyle(`:where(${requiredMark})`, { color: danger });

export const hint = style({ margin: 0, overflowWrap: "break-word" });

// 글자색 72% (반투명) — 어떤 배경에서도 4.5:1 이상
globalStyle(`:where(${hint})`, { color: "color-mix(in oklab, currentColor 72%, transparent)" });

// 오류 글은 글자색 그대로(대비), 상태 색은 아이콘과 입력 테두리가 맡는다 — 색만으로 전하지 않는다
export const error = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 6,
  margin: 0,
  overflowWrap: "break-word",
  minWidth: 0,
});

export const errorIcon = style({ flex: "none", width: "1em", height: "1lh", color: danger });

globalStyle(
  `:where(${field}[data-invalid]) :where(input:not([type="checkbox"], [type="radio"]), select, textarea)`,
  { borderColor: danger },
);

export const section = style({ containerType: "inline-size", minWidth: 0 });

export const sectionInner = style({
  display: "grid",
  gap: 16,
  "@container": {
    "(min-width: 640px)": { gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)", gap: 32 },
  },
});

export const intro = style({ display: "grid", alignContent: "start", gap: 6, minWidth: 0 });

export const sectionTitle = style({ margin: 0, overflowWrap: "break-word", minWidth: 0 });

globalStyle(`:where(${sectionTitle})`, { fontSize: "1.0625rem" });

export const sectionDescription = style({ margin: 0, overflowWrap: "break-word" });

globalStyle(`:where(${sectionDescription})`, {
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});

export const fields = style({ display: "grid", gap: 20, minWidth: 0 });

export const footer = style({ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "end" });
