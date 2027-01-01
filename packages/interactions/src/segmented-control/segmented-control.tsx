import { m } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./segmented-control.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface SegmentedControlOption {
  /** Value chosen with this option */
  value: string;
  /** Content of the option */
  label: ReactNode;
  /** Shown but cannot be chosen */
  disabled?: boolean;
}

/** @deprecated Use `SegmentedControlOption`, named after `SegmentedControl`. Removed in 1.0 */
export type SegmentedOption = SegmentedControlOption;

export interface SegmentedControlProps {
  /** Options in order */
  options: readonly SegmentedControlOption[];
  /** Accessible name of the group */
  label: string;
  /** Selected value (controlled) */
  value?: string;
  /** Initially selected value (uncontrolled). Defaults to the first enabled option */
  defaultValue?: string;
  /** Called with the value chosen */
  onValueChange?: (value: string) => void;
  /** Form field name; the selected value is submitted with the form */
  name?: string;
  /** Time for the selection to slide (s) */
  duration?: number;
  /** Class of the `<fieldset>` */
  className?: string;
  /** Each option. Style the selected one with `:has(:checked)` or `[data-checked]` */
  optionClassName?: string;
  /** The sliding background behind the selected option */
  thumbClassName?: string;
}

/**
 * A row of mutually exclusive options whose highlight slides to the one you pick.
 * Built on native radio buttons, so arrow keys, form submission and screen readers work as they do for any radio group.
 */
export function SegmentedControl({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  duration = 0.3,
  className,
  optionClassName,
  thumbClassName,
}: SegmentedControlProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const [inner, setInner] = useState(defaultValue ?? options.find((o) => !o.disabled)?.value);
  const selected = value ?? inner;

  function choose(next: string) {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  }

  return (
    <fieldset className={cx(css.root, className)}>
      <legend className={css.legend}>{label}</legend>
      {options.map((option) => {
        const checked = option.value === selected;
        return (
          <label
            key={option.value}
            className={cx(css.option, optionClassName)}
            data-checked={checked || undefined}
            data-disabled={option.disabled || undefined}
          >
            {checked && (
              <m.span
                aria-hidden
                layoutId={`${id}-thumb`}
                className={cx(css.thumb, thumbClassName)}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", visualDuration: duration, bounce: 0.15 }
                }
              />
            )}
            <input
              type="radio"
              className={css.input}
              name={name ?? id}
              value={option.value}
              checked={checked}
              disabled={option.disabled}
              onChange={() => choose(option.value)}
            />
            <span className={css.text}>{option.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
