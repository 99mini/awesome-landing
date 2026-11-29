import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "popover",
  title: "Popover",
  description:
    "버튼 옆에서 자라나는 패널. 열면 포커스가 안으로 가고, Esc·바깥 클릭·Tab 으로 벗어나면 닫힌다",
  category: "layout",
  tags: ["floating", "dialog", "focus"],
  replayable: false,
  controls: {
    offset: { label: "Offset", min: 0, max: 24, step: 2, default: 8, unit: "px" },
  },
};
