import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "marquee",
  title: "Infinite Marquee",
  description: "끊김 없이 흐르는 띠. 버튼·hover·포커스로 멈춘다 (WCAG 2.2.2)",
  category: "layout",
  tags: ["keyframes", "mask-image"],
  replayable: false,
  controls: {
    duration: { label: "Loop", min: 4, max: 40, step: 1, default: 16, unit: "s" },
  },
};
