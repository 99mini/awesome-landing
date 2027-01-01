import {
  DateRangePicker,
  Popover,
  Select,
  type DateRange,
  type DateRangePreset,
} from "@99mini/interactions";
import { useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import * as css from "./filter-bar.css";

export interface FilterOption {
  /** Value stored in `values` when chosen */
  value: string;
  /** Text shown for the option */
  label: string;
}

interface FilterBase {
  /** Key of this filter's value in `values` */
  id: string;
  /** Visible name of the filter, used for its button, field and chip */
  label: string;
}

export interface SearchFilter extends FilterBase {
  /** A text field; the value is what was typed */
  type: "search";
  /** Hint in the empty field */
  placeholder?: string;
}

export interface SelectFilter extends FilterBase {
  /** A list of options in a popover */
  type: "select";
  /** Choices in the order shown */
  options: readonly FilterOption[];
  /** Lets several options be chosen; the value is then a `string[]` */
  multiple?: boolean;
}

export interface DateRangeFilter extends FilterBase {
  /** A start and end date in a popover; the value is a `DateRange` */
  type: "dateRange";
  /** Quick ranges listed under the date fields, such as "Last 7 days" */
  presets?: readonly DateRangePreset[];
  /** Earliest date that can be chosen, `YYYY-MM-DD` */
  min?: string;
  /** Latest date that can be chosen, `YYYY-MM-DD` */
  max?: string;
}

export interface NumberRangeFilter extends FilterBase {
  /** Lowest and highest values in a popover; the value is a `NumberRange` */
  type: "numberRange";
  /** Lowest value the inputs accept */
  min?: number;
  /** Highest value the inputs accept */
  max?: number;
  /** Step of the inputs' arrows (default 1) */
  step?: number;
  /** Formats the numbers in the button and chip, such as currency */
  formatValue?: (value: number) => string;
}

export type FilterDefinition = SearchFilter | SelectFilter | DateRangeFilter | NumberRangeFilter;

/** A range of numbers; a missing end is open */
export interface NumberRange {
  /** Lowest value kept; missing means no lower limit */
  min?: number;
  /** Highest value kept; missing means no upper limit */
  max?: number;
}

/**
 * `string` for search and single select, `string[]` for multiple select, `DateRange` for date
 * ranges, `NumberRange` for number ranges
 */
export type FilterValue = string | readonly string[] | DateRange | NumberRange;

export type FilterValues = Readonly<Record<string, FilterValue | undefined>>;

export interface FilterBarLabels {
  /** Name of the list of active filters */
  activeFilters: string;
  /** Option of a single select that turns the filter off */
  any: string;
  /** Button that turns every filter off */
  clearAll: string;
  /** Accessible name of a chip's remove button */
  removeFilter: (label: string) => string;
  /** Summary of a multiple select with more than one choice */
  selectedCount: (count: number) => string;
  /** Label of a date range's start field */
  startDate: string;
  /** Label of a date range's end field */
  endDate: string;
  /** Goes between the two dates of a range */
  rangeSeparator: string;
  /** Stands in for a missing start or end date */
  openDate: string;
  /** Labels of a number range's inputs */
  minimum: string;
  /** Label of a number range's highest value input */
  maximum: string;
  /** Summary of a number range with only a lowest value, e.g. "≥ $50" */
  atLeast: (value: string) => string;
  /** Summary of a number range with only a highest value, e.g. "≤ $200" */
  atMost: (value: string) => string;
}

const LABELS: FilterBarLabels = {
  activeFilters: "Active filters",
  any: "Any",
  clearAll: "Clear filters",
  removeFilter: (label) => `Remove ${label} filter`,
  selectedCount: (count) => `${count} selected`,
  startDate: "From",
  endDate: "To",
  rangeSeparator: " – ",
  openDate: "…",
  minimum: "Min",
  maximum: "Max",
  atLeast: (value) => `≥ ${value}`,
  atMost: (value) => `≤ ${value}`,
};

export interface FilterBarProps {
  /** Accessible name of the bar */
  label: string;
  /** The filters, in the order their buttons show */
  filters: readonly FilterDefinition[];
  /** Values by filter id (controlled); a missing or empty value means the filter is off */
  values?: FilterValues;
  /** Starting values when `values` is not given (uncontrolled) */
  defaultValues?: FilterValues;
  /** Called with every filter's value when any of them changes */
  onValuesChange?: (values: FilterValues) => void;
  /** Extra controls at the end of the bar, such as a column picker */
  children?: ReactNode;
  /** Text the bar writes itself. Pass them to translate */
  labels?: Partial<FilterBarLabels>;
  /** Class of the bar's root element */
  className?: string;
  /** Class for every popover panel */
  panelClassName?: string;
  /** Class for each active filter chip */
  chipClassName?: string;
}

const EMPTY: FilterValues = {};

/**
 * Whether a filter value narrows anything: a non-empty string, a non-empty list, a range with a
 * date, or a range with a number (0 counts)
 */
export function isFilterActive(value: FilterValue | undefined): boolean {
  if (value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (isList(value)) return value.length > 0;
  if (isNumberRange(value)) return isNumber(value.min) || isNumber(value.max);
  return Boolean(value.start || value.end);
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function isNumberRange(value: FilterValue): value is NumberRange {
  return typeof value === "object" && !isList(value) && ("min" in value || "max" in value);
}

/**
 * Whether two sets of filter values narrow the same way: inactive filters are ignored, lists are
 * compared in any order and text without surrounding spaces. Use it to find the saved view that
 * matches the current filters.
 */
export function sameFilters(a: FilterValues, b: FilterValues): boolean {
  const ids = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const id of ids) {
    const x = a[id];
    const y = b[id];
    const on = isFilterActive(x);
    if (on !== isFilterActive(y)) return false;
    if (!on || x === undefined || y === undefined) continue;
    if (typeof x === "string" || typeof y === "string") {
      if (typeof x !== "string" || typeof y !== "string" || x.trim() !== y.trim()) return false;
    } else if (isList(x) || isList(y)) {
      if (!isList(x) || !isList(y)) return false;
      const set = new Set(x);
      if (set.size !== new Set(y).size || !y.every((v) => set.has(v))) return false;
    } else if (isNumberRange(x) || isNumberRange(y)) {
      const [p, q] = [asNumbers(x), asNumbers(y)];
      if (p.min !== q.min || p.max !== q.max) return false;
    } else {
      const [p, q] = [asRange(x), asRange(y)];
      if ((p.start ?? "") !== (q.start ?? "") || (p.end ?? "") !== (q.end ?? "")) return false;
    }
  }
  return true;
}

function isList(value: FilterValue): value is readonly string[] {
  return Array.isArray(value);
}

const asText = (value: FilterValue | undefined) => (typeof value === "string" ? value : "");
const asList = (value: FilterValue | undefined) => (value && isList(value) ? value : []);
const asRange = (value: FilterValue | undefined): DateRange =>
  value && typeof value === "object" && !isList(value) && !isNumberRange(value) ? value : {};
// 숫자가 아닌 끝(NaN 등)은 열린 끝으로
const asNumbers = (value: FilterValue | undefined): NumberRange => {
  if (!value || !isNumberRange(value)) return {};
  return {
    min: isNumber(value.min) ? value.min : undefined,
    max: isNumber(value.max) ? value.max : undefined,
  };
};

/**
 * Search, select and date range filters in one row, with chips for the active ones and a button
 * that clears them all. It only holds the values: narrow your rows (or your query) with them.
 */
export function FilterBar({
  label,
  filters,
  values: controlled,
  defaultValues = EMPTY,
  onValuesChange,
  children,
  labels: labelOverrides,
  className,
  panelClassName,
  chipClassName,
}: FilterBarProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const [values, setValues] = useControllable(controlled, defaultValues, onValuesChange);
  const setValue = (id: string, value: FilterValue | undefined) =>
    setValues({ ...values, [id]: value });
  const rootRef = useRef<HTMLElement>(null);

  // 누른 버튼이 사라지면 포커스가 body 로 떨어진다 — 남는 것으로 옮긴다:
  // 다음 칩, 없으면 이전 칩, 없으면 첫 필터 (칩은 key 가 같아 다시 그려져도 같은 요소다)
  const keepFocus = (removed?: HTMLElement) => {
    const root = rootRef.current;
    if (!root) return;
    const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-chip-remove]"));
    const at = removed ? buttons.indexOf(removed) : -1;
    const target =
      (at >= 0 && (buttons[at + 1] ?? buttons[at - 1])) ||
      root.querySelector<HTMLElement>(`.${css.controls} :is(input, button)`);
    target?.focus();
  };

  const summary = (filter: SelectFilter | DateRangeFilter | NumberRangeFilter): string => {
    const value = values[filter.id];
    if (filter.type === "numberRange") {
      const { min, max } = asNumbers(value);
      const format = filter.formatValue ?? String;
      if (min !== undefined && max !== undefined)
        return `${format(min)}${labels.rangeSeparator}${format(max)}`;
      return min !== undefined ? labels.atLeast(format(min)) : labels.atMost(format(max ?? 0));
    }
    if (filter.type === "dateRange") {
      const { start, end } = asRange(value);
      return `${start ?? labels.openDate}${labels.rangeSeparator}${end ?? labels.openDate}`;
    }
    const chosen = filter.multiple ? asList(value) : [asText(value)];
    const names = chosen.map((v) => filter.options.find((o) => o.value === v)?.label ?? v);
    return names.length === 1 ? (names[0] ?? "") : labels.selectedCount(names.length);
  };

  // 검색은 입력란에 이미 보이니 칩을 만들지 않는다
  const active = filters.filter((f) => isFilterActive(values[f.id]));
  const chips = active.filter(
    (f): f is SelectFilter | DateRangeFilter | NumberRangeFilter => f.type !== "search",
  );

  return (
    <search ref={rootRef} aria-label={label} className={cx(css.root, className)}>
      <div className={css.controls}>
        {filters.map((filter) => {
          if (filter.type === "search")
            return (
              <SearchField
                key={filter.id}
                filter={filter}
                value={asText(values[filter.id])}
                onChange={(next) => setValue(filter.id, next)}
              />
            );
          const on = isFilterActive(values[filter.id]);
          return (
            <Popover
              key={filter.id}
              label={filter.label}
              placement="bottom"
              className={css.trigger}
              panelClassName={cx(css.panel, panelClassName)}
              trigger={
                <span data-active={on || undefined} className={css.triggerContent}>
                  {on ? `${filter.label}: ${summary(filter)}` : filter.label}
                </span>
              }
            >
              {filter.type === "select" ? (
                filter.multiple ? (
                  <CheckList
                    filter={filter}
                    value={asList(values[filter.id])}
                    onChange={(next) => setValue(filter.id, next)}
                  />
                ) : (
                  <Select.Root
                    label={filter.label}
                    value={asText(values[filter.id])}
                    onValueChange={(next) => setValue(filter.id, next)}
                  >
                    <Select.Option value="">{labels.any}</Select.Option>
                    {filter.options.map((option) => (
                      <Select.Option key={option.value} value={option.value}>
                        {option.label}
                      </Select.Option>
                    ))}
                  </Select.Root>
                )
              ) : filter.type === "numberRange" ? (
                <NumberRangeFields
                  filter={filter}
                  value={asNumbers(values[filter.id])}
                  labels={labels}
                  onChange={(next) => setValue(filter.id, next)}
                />
              ) : (
                <DateRangePicker.Root
                  value={asRange(values[filter.id])}
                  onValueChange={(next) => setValue(filter.id, next)}
                  min={filter.min}
                  max={filter.max}
                >
                  <DateRangePicker.Fields
                    labels={{ start: labels.startDate, end: labels.endDate }}
                  />
                  {filter.presets && <DateRangePicker.Presets presets={filter.presets} />}
                </DateRangePicker.Root>
              )}
            </Popover>
          );
        })}
        {children}
      </div>
      {/* 칩이 없어도 목록을 남겨 둔다 — 줄이 생겼다 사라지며 표가 출렁이지 않게 빈 상태는 CSS 로 접는다 */}
      <ul
        aria-label={labels.activeFilters}
        data-empty={chips.length === 0 || undefined}
        className={css.chips}
      >
        {chips.map((filter) => (
          <li key={filter.id} className={cx(css.chip, chipClassName)}>
            <span>
              {filter.label}: {summary(filter)}
            </span>
            <button
              type="button"
              aria-label={labels.removeFilter(filter.label)}
              data-chip-remove=""
              className={css.chipRemove}
              onClick={(event) => {
                keepFocus(event.currentTarget);
                setValue(filter.id, undefined);
              }}
            >
              <span aria-hidden="true">×</span>
            </button>
          </li>
        ))}
        {active.length > 0 && (
          <li>
            <button
              type="button"
              className={css.clearAll}
              onClick={() => {
                keepFocus();
                setValues({
                  ...values,
                  ...Object.fromEntries(filters.map((f) => [f.id, undefined])),
                });
              }}
            >
              {labels.clearAll}
            </button>
          </li>
        )}
      </ul>
    </search>
  );
}

function SearchField({
  filter,
  value,
  onChange,
}: {
  filter: SearchFilter;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="search"
      aria-label={filter.label}
      placeholder={filter.placeholder}
      value={value}
      className={css.search}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function CheckList({
  filter,
  value,
  onChange,
}: {
  filter: SelectFilter;
  value: readonly string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset className={css.fieldset}>
      <legend className={css.legend}>{filter.label}</legend>
      {filter.options.map((option) => {
        const checked = value.includes(option.value);
        return (
          <label key={option.value} className={css.check}>
            <input
              type="checkbox"
              checked={checked}
              className={css.checkbox}
              onChange={() =>
                onChange(
                  checked ? value.filter((v) => v !== option.value) : [...value, option.value],
                )
              }
            />
            {option.label}
          </label>
        );
      })}
    </fieldset>
  );
}

function NumberRangeFields({
  filter,
  value,
  labels,
  onChange,
}: {
  filter: NumberRangeFilter;
  value: NumberRange;
  labels: FilterBarLabels;
  onChange: (value: NumberRange | undefined) => void;
}) {
  // 빈 칸은 그쪽 끝을 연다 — 둘 다 비면 필터가 꺼진다
  const set = (end: "min" | "max", text: string) => {
    const number = text.trim() === "" ? undefined : Number(text);
    const next = { ...value, [end]: Number.isFinite(number) ? number : undefined };
    onChange(isNumber(next.min) || isNumber(next.max) ? next : undefined);
  };
  return (
    <fieldset className={css.fieldset}>
      <legend className={css.legend}>{filter.label}</legend>
      <div className={css.numberRange}>
        {(["min", "max"] as const).map((end) => (
          <label key={end} className={css.numberField}>
            {end === "min" ? labels.minimum : labels.maximum}
            <input
              type="number"
              inputMode="decimal"
              min={filter.min}
              max={filter.max}
              step={filter.step}
              value={value[end] ?? ""}
              className={css.numberInput}
              onChange={(event) => set(end, event.target.value)}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
