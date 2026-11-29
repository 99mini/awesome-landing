import { assignInlineVars } from "@vanilla-extract/dynamic";
import type { ControlValues } from "../types.ts";
import { Carousel } from "./carousel.tsx";
import * as css from "./demo.css.ts";

const SLIDES = [
  {
    id: "snap",
    title: "Native snap",
    tone: "a",
    body: "Swipes and trackpads scroll the way the platform does.",
  },
  { id: "buttons", title: "Buttons", tone: "b", body: "Previous and next move exactly one slide." },
  {
    id: "keys",
    title: "Arrow keys",
    tone: "c",
    body: "Focus the carousel and use left and right.",
  },
  {
    id: "progress",
    title: "Progress",
    tone: "a",
    body: "The bar under the row fills as you scroll.",
  },
  { id: "motion", title: "Reduced motion", tone: "b", body: "Buttons jump instead of gliding." },
] as const;

export default function Demo({ width = 75 }: ControlValues) {
  return (
    <div className={css.area} style={assignInlineVars({ [css.slideVar]: `${width}%` })}>
      <Carousel
        label="Carousel demo"
        className={css.carousel}
        trackClassName={css.track}
        slideClassName={css.slide}
        controlClassName={css.control}
        progressClassName={css.progress}
        items={SLIDES.map((s) => ({
          id: s.id,
          content: (
            <div className={css.card[s.tone]}>
              <h3 className={css.title}>{s.title}</h3>
              <p className={css.body}>{s.body}</p>
            </div>
          ),
        }))}
      />
    </div>
  );
}
