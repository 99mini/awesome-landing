import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "carousel",
  title: "Snap Carousel",
  description:
    "브라우저 스크롤 스냅으로 넘기는 슬라이드. 버튼·←/→ 로도 넘기고 진행 막대가 따라 찬다",
  category: "gesture",
  tags: ["scroll-snap", "useScroll", "carousel"],
  replayable: false,
  controls: {
    width: { label: "Slide width", min: 40, max: 100, step: 5, default: 75, unit: "%" },
  },
};
