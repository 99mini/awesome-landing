import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "tabs",
  title: "Sliding Tabs",
  description: "고른 탭으로 표시줄이 미끄러져 가는 탭. 화살표·Home·End 로 옮긴다",
  category: "layout",
  tags: ["layoutId", "tabs", "keyboard"],
  replayable: false,
  controls: {
    duration: { label: "Duration", min: 0.1, max: 1, step: 0.05, default: 0.35, unit: "s" },
    vertical: { label: "Vertical", kind: "toggle", min: 0, max: 1, step: 1, default: 0 },
  },
};
