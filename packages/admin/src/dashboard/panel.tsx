import { createElement, useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./panel.css";

export interface PanelProps {
  /** Heading of the panel; also its accessible name */
  title: ReactNode;
  description?: ReactNode;
  /** Controls at the end of the heading row, such as a period select or a link */
  actions?: ReactNode;
  children: ReactNode;
  /** Heading level of the title (2) */
  headingLevel?: 2 | 3 | 4;
  className?: string;
  bodyClassName?: string;
}

/** A titled section of a dashboard page, named by its heading. */
export function Panel({
  title,
  description,
  actions,
  children,
  headingLevel = 2,
  className,
  bodyClassName,
}: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cx(css.root, className)}>
      <div className={css.head}>
        <div className={css.text}>
          {createElement(`h${headingLevel}`, { id, className: css.title }, title)}
          {description && <p className={css.description}>{description}</p>}
        </div>
        {actions && <div className={css.actions}>{actions}</div>}
      </div>
      <div className={cx(css.body, bodyClassName)}>{children}</div>
    </section>
  );
}
