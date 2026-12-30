import { createElement, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./empty-state.css";

export interface EmptyStateProps {
  /** What is missing, e.g. "No orders match these filters" */
  title: ReactNode;
  /** Why, or what to do next */
  description?: ReactNode;
  /** Buttons or links for the next step */
  actions?: ReactNode;
  /** Decorative picture above the title; hidden from assistive technology */
  icon?: ReactNode;
  /** Level of the title heading (default 3) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/** Fills an empty table, list or panel with what is missing and the next step */
export function EmptyState({
  title,
  description,
  actions,
  icon,
  headingLevel = 3,
  className,
}: EmptyStateProps) {
  return (
    <div className={cx(css.root, className)}>
      {icon && (
        <div className={css.icon} aria-hidden="true">
          {icon}
        </div>
      )}
      {createElement(`h${headingLevel}`, { className: css.title }, title)}
      {description && <p className={css.description}>{description}</p>}
      {actions && <div className={css.actions}>{actions}</div>}
    </div>
  );
}
