import { useState } from "react";
import type { ControlValues } from "../types.ts";
import * as css from "./demo.css.ts";
import { SegmentedControl } from "./segmented-control.tsx";

const RANGES = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year", disabled: true },
];

const DAYS = { day: 1, week: 7, month: 30, year: 365 } as const;

export default function Demo({ duration }: ControlValues) {
  const [range, setRange] = useState<keyof typeof DAYS>("week");
  return (
    <div className={css.area}>
      <SegmentedControl
        label="Range"
        options={RANGES}
        value={range}
        onValueChange={(v) => setRange(v as keyof typeof DAYS)}
        duration={duration}
        className={css.control}
        optionClassName={css.option}
        thumbClassName={css.thumb}
      />
      <p className={css.status}>
        Showing the last {DAYS[range]} {DAYS[range] === 1 ? "day" : "days"}
      </p>
    </div>
  );
}
