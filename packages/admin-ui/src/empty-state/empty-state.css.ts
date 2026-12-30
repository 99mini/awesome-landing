import { globalStyle, style } from "@vanilla-extract/css";

// 구조만 — 글자색은 물려받고, 설명은 글자색을 반투명하게 — 어떤 배경 위에서도 72% 라 라이트·다크 모두 4.5:1 을 넘는다 (axe 가 확인)
export const root = style({
  display: "grid",
  justifyItems: "center",
  textAlign: "center",
  gap: 8,
  minWidth: 0,
});

globalStyle(`:where(${root})`, { padding: "32px 16px" });

export const icon = style({ display: "grid", placeItems: "center", lineHeight: 0 });

globalStyle(`:where(${icon})`, {
  marginBottom: 4,
  color: "color-mix(in oklab, currentColor 65%, transparent)",
});

export const title = style({
  margin: 0,
  overflowWrap: "break-word",
  minWidth: 0,
  maxWidth: "100%",
});

globalStyle(`:where(${title})`, { fontSize: "1rem", fontWeight: 600 });

export const description = style({
  margin: 0,
  maxWidth: "48ch",
  overflowWrap: "break-word",
});

globalStyle(`:where(${description})`, {
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: 8,
  marginTop: 8,
});
