import type { InteractionMeta } from "../types.ts";

export const meta: InteractionMeta = {
  slug: "scroll-progress",
  title: "Scroll Progress",
  description:
    "스크롤한 만큼 차오르는 막대. 페이지·상자·글 하나를 기준으로 잴 수 있고, 이름을 주면 스크린 리더가 읽는다",
  category: "scroll",
  tags: ["useScroll", "scaleX", "progressbar"],
  replayable: false,
  controls: {
    smooth: { label: "Smooth", kind: "toggle", min: 0, max: 1, step: 1, default: 1 },
  },
};
