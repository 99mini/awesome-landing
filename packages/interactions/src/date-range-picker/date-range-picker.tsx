import {
  createContext,
  useContext,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx.ts";
import * as css from "./date-range-picker.css.ts";

export interface DateRange {
  start?: string;
  end?: string;
}

interface DateRangeContextValue {
  value: DateRange;
  setStart: (value: string) => void;
  setEnd: (value: string) => void;
  setRange: (value: DateRange) => void;
  min?: string;
  max?: string;
}

const DateRangeContext = createContext<DateRangeContextValue | null>(null);

function useDateRangePicker() {
  const context = useContext(DateRangeContext);
  if (!context) throw new Error("DateRangePicker parts must be used inside DateRangePicker.Root");
  return context;
}

export interface DateRangePickerRootProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  min?: string;
  max?: string;
  children: ReactNode;
  className?: string;
}

export function DateRangePickerRoot({
  value: controlled,
  defaultValue = {},
  onValueChange,
  min,
  max,
  children,
  className,
}: DateRangePickerRootProps) {
  const [inner, setInner] = useState<DateRange>(defaultValue);
  const value = controlled ?? inner;

  const setRange = (next: DateRange) => {
    if (controlled === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <DateRangeContext.Provider
      value={{
        value,
        min,
        max,
        setStart: (start) => setRange({ ...value, start: start || undefined }),
        setEnd: (end) => setRange({ ...value, end: end || undefined }),
        setRange,
      }}
    >
      <div className={cx(css.root, className)}>{children}</div>
    </DateRangeContext.Provider>
  );
}

export interface DateRangePickerFieldsProps {
  startLabel?: string;
  endLabel?: string;
  className?: string;
}

export function DateRangePickerFields({
  startLabel = "Start date",
  endLabel = "End date",
  className,
}: DateRangePickerFieldsProps) {
  const { value, setStart, setEnd, min, max } = useDateRangePicker();

  return (
    <div className={cx(css.fields, className)}>
      <label className={css.field}>
        <span>{startLabel}</span>
        <input
          type="date"
          value={value.start ?? ""}
          min={min}
          max={value.end ?? max}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setStart(event.target.value)}
        />
      </label>
      <label className={css.field}>
        <span>{endLabel}</span>
        <input
          type="date"
          value={value.end ?? ""}
          min={value.start ?? min}
          max={max}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setEnd(event.target.value)}
        />
      </label>
    </div>
  );
}

export interface DateRangePreset {
  id: string;
  label: string;
  range: DateRange | (() => DateRange);
}

export interface DateRangePickerPresetsProps {
  presets: readonly DateRangePreset[];
  className?: string;
}

export function DateRangePickerPresets({ presets, className }: DateRangePickerPresetsProps) {
  const { setRange } = useDateRangePicker();

  return (
    <div className={cx(css.presets, className)}>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => setRange(typeof preset.range === "function" ? preset.range() : preset.range)}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}

export interface DateRangePickerSummaryProps {
  emptyLabel?: string;
  separator?: string;
  className?: string;
}

export function DateRangePickerSummary({
  emptyLabel = "Any time",
  separator = " – ",
  className,
}: DateRangePickerSummaryProps) {
  const { value } = useDateRangePicker();
  const text =
    value.start || value.end
      ? `${value.start ?? "…"}${separator}${value.end ?? "…"}`
      : emptyLabel;

  return <span className={className}>{text}</span>;
}

export const DateRangePicker = {
  Root: DateRangePickerRoot,
  Fields: DateRangePickerFields,
  Presets: DateRangePickerPresets,
  Summary: DateRangePickerSummary,
} as const;
