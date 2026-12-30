import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Charts keep to structure like the rest of the package, with one exception: series need hues.
 * The defaults are a categorical palette checked for color-vision deficiency, chosen per theme
 * (not flipped): override `--chart-1` … `--chart-8` on `:root` or any ancestor to use your brand's.
 */
// dataviz 검증기로 확인: CVD·정상 시각 분리 모두 통과. 라이트(흰 바탕)에서 3·4·5번(aqua·yellow·magenta)은
// 바탕 대비 3:1 미만 — 범례·툴팁·숨긴 데이터 표가 값을 글자로 전하므로 색만으로 읽지 않는다
const LIGHT = [
  "#2a78d6",
  "#eb6834",
  "#1baf7a",
  "#eda100",
  "#e87ba4",
  "#008300",
  "#6250d6",
  "#e34948",
];
const DARK = [
  "#3987e5",
  "#d95926",
  "#199e70",
  "#c98500",
  "#d55181",
  "#008300",
  "#9085e9",
  "#e66767",
];
const palette = (hexes: string[]) =>
  Object.fromEntries(hexes.map((hex, i) => [`--chart-${i + 1}`, hex]));

const focusRing = {
  "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const;

// 범례와 판 사이를 띄운다 — 판의 포커스 링이 범례에 닿지 않게
// 열을 minmax(0, 1fr) 로 — 기본(auto) 열은 그려진 svg 너비만큼 넓어져서, 화면이 좁아져도 재는 폭이 줄지 않는다
export const root = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 8,
  minWidth: 0,
});

// 팔레트는 문서 루트에 둔다 — 차트 요소에 직접 두면 바깥 요소가 바꾼 값을 가려 버린다.
// :where 로 우선순위 0 이라 쓰는 쪽은 :root 를 포함해 어느 조상에서든 덮어쓸 수 있다
globalStyle(":where(:root)", { vars: palette(LIGHT) });
globalStyle(':where(:root:not([data-theme="light"]))', {
  "@media": { "(prefers-color-scheme: dark)": { vars: palette(DARK) } },
});
globalStyle(':where(:root[data-theme="dark"])', { vars: palette(DARK) });

// 키보드로 값을 읽는 판 — 포커스 링은 판 둘레에
export const plot = style({ position: "relative", selectors: focusRing });

export const svg = style({ display: "block", overflow: "visible" });

// 축·격자는 물러나 있게: 글자는 글자색, 선은 옅게
globalStyle(`${svg} :where(text)`, { fill: "currentColor", fontSize: 12 });
export const grid = style({ stroke: "color-mix(in oklab, CanvasText 12%, transparent)" });
export const baseline = style({ stroke: "color-mix(in oklab, CanvasText 40%, transparent)" });
export const crosshair = style({ stroke: "color-mix(in oklab, CanvasText 40%, transparent)" });

export const tooltip = style({
  position: "absolute",
  top: 0,
  zIndex: 1,
  display: "grid",
  gap: 2,
  pointerEvents: "none",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
});

globalStyle(`:where(${tooltip})`, {
  padding: "6px 8px",
  fontSize: 13,
  background: "Canvas",
  color: "CanvasText",
  border: "1px solid color-mix(in oklab, CanvasText 20%, transparent)",
  borderRadius: 6,
  boxShadow: "0 2px 8px color-mix(in oklab, CanvasText 12%, transparent)",
});

export const tooltipTitle = style({ fontWeight: 600 });

export const tooltipRow = style({ display: "flex", alignItems: "center", gap: 6 });

export const tooltipValue = style({ marginInlineStart: "auto", paddingInlineStart: 12 });

export const swatch = style({ flex: "none", width: 10, height: 10, borderRadius: 2 });

export const legend = style({
  display: "flex",
  flexWrap: "wrap",
  gap: "4px 16px",
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const legendItem = style({ display: "inline-flex", alignItems: "center", gap: 6 });

globalStyle(`:where(${legend})`, { fontSize: 13 });

export const frame = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 12,
  margin: 0,
  minWidth: 0,
});

export const caption = style({ display: "grid", gap: 2 });

export const frameTitle = style({ fontWeight: 600 });

export const frameDescription = style({ margin: 0 });

export const message = style({ display: "grid", placeItems: "center", textAlign: "center" });

globalStyle(`:where(${message})`, {
  padding: 16,
  border: "1px dashed color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 8,
});

export const donut = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 });

export const donutCenter = style({
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  pointerEvents: "none",
});

// 작은 추세선 — 축 없이 선 하나. 색은 --sparkline-color (기본 1번 계열색), 조상에서 바꿀 수 있다
export const sparkline = style({
  display: "block",
  minWidth: 0,
  color: "var(--sparkline-color, var(--chart-1))",
});
