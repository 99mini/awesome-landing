import { useId, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";
import type { StatusTone } from "../status/status-badge";
import * as css from "./meter.css";

const formatNumber = (value: number) => value.toLocaleString();

export interface MeterProps {
  /** What is measured, e.g. "Storage" */
  label: ReactNode;
  value: number;
  min?: number;
  max: number;
  /** Formats `value` and `max` in the default text (default: with grouping, like the charts) */
  formatValue?: (value: number) => string;
  /** Text beside the label and read with the value (default "42 of 100") */
  valueText?: (value: number, max: number) => string;
  /** More about the value, under the bar */
  description?: ReactNode;
  /** Colors the bar with a status color; say what it means in `description` too */
  tone?: Exclude<StatusTone, "neutral" | "info">;
  className?: string;
}

/**
 * A value within a known range (a quota, a goal) as a labelled bar with `role="meter"`.
 * Values outside the range keep their text and fill the bar to its end.
 */
export function Meter({
  label,
  value,
  min = 0,
  max,
  formatValue = formatNumber,
  valueText,
  description,
  tone,
  className,
}: MeterProps) {
  const labelId = useId();
  const descriptionId = useId();
  const span = max - min;
  const share = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0;
  const text = valueText ? valueText(value, max) : `${formatValue(value)} of ${formatValue(max)}`;
  return (
    <div className={cx(css.root, className)}>
      <div className={css.head}>
        <span id={labelId} className={css.label}>
          {label}
        </span>
        <span className={css.value} aria-hidden="true">
          {text}
        </span>
      </div>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 네이티브 <meter> 는 막대를 브라우저마다 따로 꾸며야 한다. ARIA 값은 모두 단다
        role="meter"
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        // 범위 밖 값은 범위 끝으로 — aria-valuenow 는 min~max 안이어야 한다. 실제 값은 valuetext 가 말한다
        aria-valuenow={Math.min(max, Math.max(min, value))}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={text}
        data-tone={tone}
        className={css.track}
        style={{ "--meter-share": share } as CSSProperties}
      >
        <div className={css.fill} />
      </div>
      {description && (
        <p id={descriptionId} className={css.description}>
          {description}
        </p>
      )}
    </div>
  );
}
