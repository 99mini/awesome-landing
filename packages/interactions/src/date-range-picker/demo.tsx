import { useState } from "react";
import { Popover } from "../popover/popover.tsx";
import { DateRangePicker, type DateRange, type DateRangePreset } from "./date-range-picker.tsx";
import * as css from "./demo.css.ts";

const iso = (date: Date) => date.toISOString().slice(0, 10);
const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return iso(date);
};

const PRESETS: DateRangePreset[] = [
  { id: "7d", label: "Last 7 days", range: () => ({ start: daysAgo(6), end: iso(new Date()) }) },
  { id: "30d", label: "Last 30 days", range: () => ({ start: daysAgo(29), end: iso(new Date()) }) },
  { id: "all", label: "Any time", range: {} },
];

export default function Demo() {
  const [range, setRange] = useState<DateRange>({});

  return (
    <Popover
      trigger={
        <DateRangePicker.Root value={range}>
          <DateRangePicker.Summary />
        </DateRangePicker.Root>
      }
      label="Date range"
      panelClassName={css.panel}
    >
      <DateRangePicker.Root value={range} onValueChange={setRange}>
        <DateRangePicker.Presets presets={PRESETS} />
        <DateRangePicker.Fields />
      </DateRangePicker.Root>
    </Popover>
  );
}
