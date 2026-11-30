import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "segmented-control",
  title: "Segmented Control",
  description:
    "고른 칸으로 배경이 미끄러지는 선택지. 실제 라디오 버튼이라 화살표·폼 제출이 그대로 된다",
  category: "layout",
  tags: ["layoutId", "radio", "form"],
  replayable: false,
  controls: {
    duration: { label: "Duration", min: 0.1, max: 1, step: 0.05, default: 0.3, unit: "s" },
  },
};
