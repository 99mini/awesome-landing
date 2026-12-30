import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import * as css from "./date-range-picker.css";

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
  disabled: boolean;
}

const DateRangeContext = createContext<DateRangeContextValue | null>(null);

const NO_RANGE: DateRange = {};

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
  /** Turns off the date fields and the presets, and leaves the dates out of form submission */
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

export function DateRangePickerRoot({
  value: controlled,
  defaultValue = NO_RANGE,
  onValueChange,
  min,
  max,
  disabled = false,
  children,
  className,
}: DateRangePickerRootProps) {
  const [inner, setInner] = useState<DateRange>(defaultValue);
  const value = controlled ?? inner;

  // 값이 그대로면 같은 객체를 준다 — Root 가 다시 그려져도 필드·프리셋이 따라 그려지지 않게
  const context = useMemo<DateRangeContextValue>(() => {
    const setRange = (next: DateRange) => {
      if (controlled === undefined) setInner(next);
      onValueChange?.(next);
    };
    return {
      value,
      min,
      max,
      disabled,
      setStart: (start) => setRange({ ...value, start: start || undefined }),
      setEnd: (end) => setRange({ ...value, end: end || undefined }),
      setRange,
    };
  }, [value, min, max, disabled, controlled, onValueChange]);

  return (
    <DateRangeContext.Provider value={context}>
      <div className={cx(css.root, className)}>{children}</div>
    </DateRangeContext.Provider>
  );
}

export interface DateRangePickerFieldsProps {
  startLabel?: string;
  endLabel?: string;
  /** Form field name of the start date (submitted as `YYYY-MM-DD`, or empty) */
  startName?: string;
  /** Form field name of the end date (submitted as `YYYY-MM-DD`, or empty) */
  endName?: string;
  className?: string;
}

export function DateRangePickerFields({
  startLabel = "Start date",
  endLabel = "End date",
  startName,
  endName,
  className,
}: DateRangePickerFieldsProps) {
  const { value, setStart, setEnd, min, max, disabled } = useDateRangePicker();

  return (
    <div className={cx(css.fields, className)}>
      <label className={css.field}>
        <span>{startLabel}</span>
        <input
          type="date"
          name={startName}
          disabled={disabled}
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
          name={endName}
          disabled={disabled}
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
  const { setRange, disabled } = useDateRangePicker();

  return (
    <div className={cx(css.presets, className)}>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          disabled={disabled}
          onClick={() =>
            setRange(typeof preset.range === "function" ? preset.range() : preset.range)
          }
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
    value.start || value.end ? `${value.start ?? "…"}${separator}${value.end ?? "…"}` : emptyLabel;

  return <span className={className}>{text}</span>;
}

export const DateRangePicker = {
  Root: DateRangePickerRoot,
  Fields: DateRangePickerFields,
  Presets: DateRangePickerPresets,
  Summary: DateRangePickerSummary,
} as const;
