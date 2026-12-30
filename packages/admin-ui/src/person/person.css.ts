import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  maxWidth: "100%",
  minWidth: 0,
  verticalAlign: "middle",
});

// 이니셜 원 — 글자색을 옅게 섞은 면. 사람마다 색을 바꾸지 않는다
export const avatar = style({
  flex: "none",
  display: "grid",
  placeItems: "center",
  width: "var(--person-size)",
  height: "var(--person-size)",
  borderRadius: "50%",
  overflow: "hidden",
  fontSize: "calc(var(--person-size) * 0.4)",
  fontWeight: 600,
  lineHeight: 1,
  userSelect: "none",
});

globalStyle(`:where(${avatar})`, {
  background: "color-mix(in oklab, currentColor 14%, transparent)",
});

export const photo = style({ width: "100%", height: "100%", objectFit: "cover" });

export const text = style({ display: "grid", minWidth: 0 });

const cut = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

export const name = style({ ...cut, minWidth: 0 });

export const detail = style({ ...cut, minWidth: 0 });

globalStyle(`:where(${detail})`, {
  fontSize: "0.875em",
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});
