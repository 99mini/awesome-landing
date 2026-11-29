import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "bottom-sheet",
  title: "Bottom Sheet",
  description:
    "아래에서 올라와 정해 둔 높이에 멈추는 시트. 손잡이를 끌거나 ↑/↓ 로 높이를 바꾸고, 빠르게 내리면 닫힌다",
  category: "gesture",
  tags: ["drag", "snap", "dialog"],
  replayable: false,
  controls: {
    low: { label: "Low snap", min: 25, max: 60, step: 5, default: 45, unit: "%" },
    duration: { label: "Duration", min: 0.15, max: 0.8, step: 0.05, default: 0.35, unit: "s" },
  },
};
