import { createVar, globalStyle, keyframes, style } from "@vanilla-extract/css";

export const durationVar = createVar();
export const gapVar = createVar();

const scroll = keyframes({
  from: { transform: "translateX(0)" },
  to: { transform: "translateX(-50%)" },
});

export const viewport = style({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  // 양 끝을 부드럽게 흐리게
  // mask 는 알파만 쓰므로 불투명한 currentColor 로 충분하다
  maskImage:
    "linear-gradient(to right, transparent, currentColor 8%, currentColor 92%, transparent)",
});

export const track = style({
  display: "flex",
  width: "max-content",
  // 무한 루프는 CSS 애니메이션이 가장 가볍다 (JS 프레임 업데이트 없음)
  animation: `${scroll} ${durationVar} linear infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": { animation: "none" },
  },
});

// 앱이 MotionConfig reducedMotion="always" 로 동작을 줄였을 때 (OS 설정은 위 @media 가 맡는다)
export const still = style({ animation: "none" });

export const reverse = style({
  animationDirection: "reverse",
});

export const pausable = style({
  selectors: {
    [`${viewport}:hover &`]: { animationPlayState: "paused" },
    // 안의 링크 등에 포커스가 있을 때도 — 키보드로 읽는 동안 흘러가지 않게
    [`${viewport}:focus-within &`]: { animationPlayState: "paused" },
  },
});

export const paused = style({ animationPlayState: "paused" });

/** Holds the band and the pause button side by side (only with `control`) */
export const root = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  minWidth: 0,
});

export const control = style({
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  width: 32,
  height: 32,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
  // 동작 줄이기에서는 처음부터 멈춰 있으므로 버튼도 필요 없다
  "@media": { "(prefers-reduced-motion: reduce)": { display: "none" } },
});

globalStyle(`:where(${control})`, {
  padding: 0,
  border: "1px solid currentColor",
  borderRadius: 999,
  background: "transparent",
  color: "inherit",
});

export const group = style({
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  gap: gapVar,
  // 두 그룹 사이 간격도 gap 과 같게 해서 이음새가 보이지 않게
  paddingRight: gapVar,
});
