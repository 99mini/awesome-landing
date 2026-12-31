import { createElement, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./page-header.css";

export interface PageHeaderProps {
  title: ReactNode;
  /** One sentence under the title */
  description?: ReactNode;
  /** Usually `Breadcrumbs`, shown over the title */
  breadcrumbs?: ReactNode;
  /** Buttons at the end of the title row; they wrap under the title on narrow screens */
  actions?: ReactNode;
  /** Heading level of the title (1) */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  titleClassName?: string;
}

/** Title row of a page: breadcrumbs, the title with a description, and page actions. */
export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  headingLevel = 1,
  className,
  titleClassName,
}: PageHeaderProps) {
  return (
    <div className={cx(css.root, className)}>
      {breadcrumbs}
      <div className={css.row}>
        <div className={css.text}>
          {createElement(`h${headingLevel}`, { className: cx(css.title, titleClassName) }, title)}
          {description && <p className={css.description}>{description}</p>}
        </div>
        {actions && <div className={css.actions}>{actions}</div>}
      </div>
    </div>
  );
}
