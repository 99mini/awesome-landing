import "@awesome/theme/reset";
import "@awesome/theme/modes";
import { vars } from "@awesome/theme";
import { globalStyle } from "@vanilla-extract/css";

globalStyle("body", {
  background: vars.color.bg,
  color: vars.color.text,
});

// admin-ui 의 기본 스타일은 시스템 색(Canvas·CanvasText)이다. 테마의 color-scheme 이 라이트·다크를 정하므로
// 구조선(CanvasText 를 섞은 선)은 그대로 따라오고, 면 색만 app.css.ts 의 클래스로 테마 토큰에 맞춘다
globalStyle("a", {
  color: "inherit",
});

// 누르는 순간 (Hallmark 26b)
globalStyle(":where(button, a):active", { transform: "translateY(1px)" });

globalStyle(":where(button, input, select, textarea):disabled", {
  opacity: 0.45,
  cursor: "not-allowed",
});

// 포커스는 즉시, 강조색으로 (Hallmark — 모든 인터랙티브 요소)
globalStyle(":where(a, button, input, select, textarea, [tabindex]):focus-visible", {
  outline: `2px solid ${vars.color.accent}`,
  outlineOffset: 2,
});
