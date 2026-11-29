import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "tooltip",
  title: "Tooltip",
  description:
    "가리키거나 포커스·탭하면 나타나는 설명. 말풍선 위로 옮겨도 남고 Esc 로 닫으며, 자리가 없으면 반대쪽으로 뒤집힌다",
  category: "hover",
  tags: ["floating", "aria-describedby", "WCAG 1.4.13"],
  replayable: false,
  controls: {
    delay: { label: "Delay", min: 0, max: 1000, step: 50, default: 400, unit: "ms" },
  },
};
