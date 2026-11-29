import type { ControlValues } from "../types.ts";
import * as css from "./demo.css.ts";
import { Tabs } from "./tabs.tsx";

const ITEMS = [
  {
    id: "overview",
    label: "Overview",
    content: "One indicator moves between tabs, so the eye follows the change instead of jumping.",
  },
  {
    id: "keyboard",
    label: "Keyboard",
    content: "Arrow keys move and select. Home and End jump to the first and last tab.",
  },
  {
    id: "motion",
    label: "Motion",
    content: "With reduced motion the indicator moves at once and the panel does not fade.",
  },
  { id: "later", label: "Later", content: "", disabled: true },
] as const;

export default function Demo({ duration, vertical }: ControlValues) {
  return (
    <div className={css.area}>
      <Tabs
        label="Sliding tabs demo"
        items={ITEMS}
        duration={duration}
        orientation={vertical ? "vertical" : "horizontal"}
        className={css.tabs}
        listClassName={css.list}
        tabClassName={css.tab}
        indicatorClassName={css.indicator}
        panelClassName={css.panel}
      />
    </div>
  );
}
