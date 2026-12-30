import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./form.css";

/** Props to spread onto the field's control so its label, hint and error are read with it */
export interface FormFieldControl {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
}

export interface FormFieldLabels {
  /** Read after the label of a required field (the visible mark is a decorative `*`) */
  required: string;
}

const LABELS: FormFieldLabels = { required: "required" };

export interface FormFieldProps {
  label: ReactNode;
  /** Help under the label, linked with `aria-describedby` */
  hint?: ReactNode;
  /** Error under the control; marks the control `aria-invalid` and is linked with `aria-describedby` */
  error?: ReactNode;
  /** Adds `required` to the control and a mark after the label */
  required?: boolean;
  /** Renders the control; spread `control` onto it */
  children: (control: FormFieldControl) => ReactNode;
  labels?: Partial<FormFieldLabels>;
  className?: string;
}

/**
 * A label, optional hint and error around one control. The control comes from a render function
 * that receives the `id` and ARIA attributes, so any input works: native, `Select`, `Combobox`.
 */
export function FormField({
  label,
  hint,
  error,
  required = false,
  children,
  labels: labelOverrides,
  className,
}: FormFieldProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ");
  return (
    <div className={cx(css.field, className)} data-invalid={error ? "" : undefined}>
      <label htmlFor={id} className={css.label}>
        {label}
        {required && (
          <>
            <span className={css.requiredMark} aria-hidden="true">
              {" *"}
            </span>
            <span className={visuallyHidden}>{` (${labels.required})`}</span>
          </>
        )}
      </label>
      {hint && (
        <p id={hintId} className={css.hint}>
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-describedby": describedBy || undefined,
        "aria-invalid": error ? true : undefined,
        required: required || undefined,
      })}
      {error && (
        <p id={errorId} className={css.error}>
          <svg className={css.errorIcon} viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <path d="M8 4.5v4M8 11v.5" stroke="Canvas" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
