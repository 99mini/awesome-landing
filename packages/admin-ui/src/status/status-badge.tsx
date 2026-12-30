import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./status-badge.css";

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface StatusBadgeProps {
  /** Which state this is; picks the color and the icon shape (default `neutral`) */
  tone?: StatusTone;
  /** The state in words, e.g. "Paid". The text carries the meaning; color and icon only repeat it */
  children: ReactNode;
  /** Replaces the tone's icon; `false` leaves it out */
  icon?: ReactNode | false;
  className?: string;
}

// tone 마다 모양이 다르다 — 색을 구분하기 어려워도 모양으로 알아본다
const ICONS: Record<StatusTone, ReactNode> = {
  neutral: <circle cx="8" cy="8" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />,
  info: (
    <>
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path d="M8 7v4.5M8 4.6v.1" stroke="Canvas" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  success: (
    <>
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path
        d="m5 8.2 2 2 4-4.4"
        fill="none"
        stroke="Canvas"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  warning: (
    <>
      <path d="M8 1.2 15.2 14H.8z" fill="currentColor" strokeLinejoin="round" />
      <path d="M8 6v3.6M8 11.8v.1" stroke="Canvas" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  danger: (
    <>
      <path d="M5.1 1h5.8L15 5.1v5.8L10.9 15H5.1L1 10.9V5.1z" fill="currentColor" />
      <path
        d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4"
        stroke="Canvas"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
};

/**
 * A state shown as an icon and words, e.g. "Paid" or "Failed". Each tone has its own icon shape,
 * so the state never depends on color alone; the icon is decorative and the text is what is read.
 */
export function StatusBadge({ tone = "neutral", children, icon, className }: StatusBadgeProps) {
  return (
    <span data-tone={tone} className={cx(css.root, className)}>
      {icon !== false &&
        (icon ?? (
          <svg viewBox="0 0 16 16" aria-hidden="true" className={css.icon} data-icon={tone}>
            {ICONS[tone]}
          </svg>
        ))}
      <span className={css.label}>{children}</span>
    </span>
  );
}
