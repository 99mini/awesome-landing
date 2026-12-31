import { vars } from "@awesome/theme";
import { globalStyle, style } from "@vanilla-extract/css";

// admin-ui 의 면(Canvas)을 테마의 면으로. 선은 color-scheme 을 따라 그대로 둔다
export const shell = style({ background: vars.color.bg });
export const header = style({ background: vars.color.surface });
export const sidebar = style({ background: vars.color.bg });
export const main = style({ minWidth: 0 });

export const brand = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontWeight: 700,
  fontSize: 16,
  whiteSpace: "nowrap",
});

export const mark = style({
  inlineSize: 22,
  blockSize: 22,
  borderRadius: vars.radius.sm,
  background: vars.color.accent,
  flex: "none",
});

export const headerTools = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginInlineStart: "auto",
  minWidth: 0,
});

export const sample = style({
  color: vars.color.muted,
  fontSize: 13,
  "@media": { "(max-width: 640px)": { display: "none" } },
});

export const button = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minBlockSize: 36,
  paddingInline: 12,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  font: "inherit",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
  transition: "background-color 150ms",
  selectors: { "&:hover": { background: vars.color.border } },
});

export const primary = style([
  button,
  {
    borderColor: vars.color.accent,
    background: vars.color.accent,
    color: vars.color.accentInk,
    selectors: { "&:hover": { background: vars.color.accent, opacity: 0.9 } },
  },
]);

// CommandMenu 의 className 은 바깥 틀에 붙는다 — 그 안의 여는 버튼을 다른 버튼과 같게
export const palette = style({});
globalStyle(`${palette} > button`, {
  minBlockSize: 36,
  paddingInline: 12,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  font: "inherit",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
});

export const page = style({
  display: "grid",
  gap: 24,
  minWidth: 0,
  maxWidth: 1280,
});

export const title = style({
  fontSize: "clamp(24px, 3vw, 30px)",
  lineHeight: 1.2,
  overflowWrap: "break-word",
  minWidth: 0,
});

export const muted = style({ color: vars.color.muted });

export const surface = style({
  background: vars.color.surface,
  borderColor: vars.color.border,
  borderRadius: vars.radius.lg,
});

export const metric = style([surface, { minWidth: 0 }]);

export const link = style({
  color: vars.color.accent,
  fontWeight: 500,
  textUnderlineOffset: 3,
});

export const navLink = style({ borderRadius: vars.radius.md });

export const count = style({ color: vars.color.muted, fontSize: 14 });

// 넓으면 본문 + 옆 패널, 좁으면 한 줄로
export const split = style({
  display: "grid",
  gap: 24,
  gridTemplateColumns: "minmax(0, 1fr)",
  alignItems: "start",
  "@media": { "(min-width: 1100px)": { gridTemplateColumns: "minmax(0, 1fr) 320px" } },
});

export const list = style({
  display: "grid",
  gap: 12,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const eventItem = style({
  display: "grid",
  gap: 2,
  paddingBlock: 8,
  borderBlockEnd: `1px solid ${vars.color.border}`,
  selectors: { "&:last-child": { borderBlockEnd: "none" } },
});

export const bulk = style({ display: "flex", gap: 8, flexWrap: "wrap" });

export const toolbar = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  flexWrap: "wrap",
});

export const charts = style({
  display: "grid",
  gap: 24,
  gridTemplateColumns: "minmax(0, 1fr)",
  "@media": { "(min-width: 900px)": { gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)" } },
});

// 일정 색 — 강조는 데모용 signal 계열만 (UI 강조색은 선택·포커스에만)
export const event = style({
  selectors: {
    '&[data-tone="money"]': {
      background: `color-mix(in oklab, ${vars.color.signal} 22%, transparent)`,
    },
    '&[data-tone="launch"]': {
      background: `color-mix(in oklab, ${vars.color.signalAlt} 22%, transparent)`,
    },
    '&[data-tone="closed"]': {
      background: `color-mix(in oklab, ${vars.color.muted} 22%, transparent)`,
    },
  },
});

globalStyle(`${surface} h2, ${surface} h3`, { fontSize: 16, fontWeight: 600 });
// Panel 의 머리(제목 + 설명) — 설명은 흐린 글자로
globalStyle(`${surface} > :first-child p`, { color: vars.color.muted, fontSize: 14 });
// 표의 머리 줄과 고정 열은 아래 행을 가리려고 면 색을 칠한다 — admin-ui 기본(Canvas) 대신 패널 면으로
globalStyle(`${surface} thead th, ${surface} td[data-pin], ${surface} tfoot :is(th, td)`, {
  backgroundColor: vars.color.surface,
});

// 좁은 화면에서는 이름을 화면 밖으로 (읽기 도구에는 남긴다) — 메뉴·검색·테마 버튼이 한 줄에 들어가게
export const brandName = style({
  "@media": {
    "(max-width: 480px)": {
      position: "absolute",
      width: 1,
      height: 1,
      overflow: "hidden",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
    },
  },
});

// 주문 상세 패널 — 테마의 면과 글자
export const drawer = style({
  background: vars.color.surface,
  color: vars.color.text,
  borderColor: vars.color.border,
});

// 작업 메뉴의 되돌릴 수 없는 항목(data-tone="danger") — 글자색에 위험 색을 섞어 두 테마 모두 대비를 지킨다
globalStyle('[role="menu"] [data-tone="danger"]', {
  color: `color-mix(in oklab, var(--status-danger) 70%, ${vars.color.text})`,
});

// 설정 화면 — 섹션 사이에 줄, 입력은 버튼과 같은 높이 · 테두리
// surface 를 합치지 않는다 — surface 의 Panel 머리 규칙(첫 자식 안의 p)이 첫 섹션에만 걸린다
export const settings = style({
  display: "grid",
  gap: 28,
  padding: 24,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.lg,
  background: vars.color.surface,
});

// 설명 · 도움말 · 오류 글은 한 크기로
globalStyle(`${settings} p`, { fontSize: 14 });

export const divider = style({
  margin: 0,
  border: 0,
  borderTop: `1px solid ${vars.color.border}`,
});

export const input = style({
  minBlockSize: 36,
  inlineSize: "100%",
  maxInlineSize: 420,
  paddingInline: 10,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  font: "inherit",
  fontSize: 14,
  selectors: {
    "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 1 },
    // 라이브러리의 오류 테두리는 :where() 라 이 클래스가 덮는다 — 같은 상태 색을 다시 단다
    '&[aria-invalid="true"]': { borderColor: "var(--status-danger)" },
  },
});

// 확인 창 — 면은 테마 토큰, 버튼은 다른 버튼과 같은 높이 · 모양
export const confirm = style({
  background: vars.color.surface,
  color: vars.color.text,
  borderColor: vars.color.border,
  borderRadius: vars.radius.lg,
});

globalStyle(`${confirm} button`, {
  minBlockSize: 36,
  paddingInline: 12,
  borderColor: vars.color.border,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceRaised,
  fontSize: 14,
  fontWeight: 500,
});

// 되돌릴 수 없는 확인 버튼 — 메뉴의 위험 항목과 같은 색 규칙
globalStyle(`${confirm} button[data-tone="danger"]`, {
  borderColor: "var(--status-danger)",
  color: `color-mix(in oklab, var(--status-danger) 70%, ${vars.color.text})`,
});

// 단축키 목록 — 확인 창과 같은 면
export const shortcuts = style({
  background: vars.color.surface,
  color: vars.color.text,
  borderColor: vars.color.border,
  borderRadius: vars.radius.lg,
});

// 값 옆의 복사 버튼
export const copyRow = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  flexWrap: "wrap",
});

// 체크박스와 글자 한 줄 — 버튼 줄과 높이를 맞춘다
export const check = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minBlockSize: 36,
  fontSize: 14,
  cursor: "pointer",
});

// 작업 결과 알림 — 화면 아래 끝 구석, 좁은 화면에서는 양옆 16px 을 남긴다
export const toasts = style({
  position: "fixed",
  insetBlockEnd: 16,
  insetInlineEnd: 16,
  zIndex: 20,
  width: "min(360px, calc(100% - 32px))",
});

export const toast = style({
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  fontSize: 14,
});

// 주문 Drawer 의 메모 — 표 아래, 저장 버튼은 오른쪽 끝
export const noteForm = style({
  display: "grid",
  gap: 12,
  justifyItems: "end",
  marginBlockStart: 24,
  paddingBlockStart: 20,
  borderBlockStart: `1px solid ${vars.color.border}`,
});
globalStyle(`${noteForm} > :first-child`, { justifySelf: "stretch" });

export const textarea = style({
  inlineSize: "100%",
  padding: 10,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  font: "inherit",
  fontSize: 14,
  resize: "vertical",
});

// 메모가 있는 주문 표시 — 주문 번호 옆 작은 글자
// inline-block 이라 링크 밑줄이 이어지지 않는다
export const noteMark = style({
  display: "inline-block",
  marginInlineStart: 8,
  paddingInline: 6,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.sm,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 500,
});

// 화면에는 없고 스크린 리더만 읽는 글자
export const hidden = style({
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
});

// 주문 표의 고객 열 — 아바타 + 이름 한 줄이 들어갈 만큼
export const customerColumn = style({ minWidth: 176 });
