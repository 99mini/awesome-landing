import { createElement, useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./form.css";

export interface SettingsSectionProps {
  title: ReactNode;
  /** What these settings change */
  description?: ReactNode;
  /** The fields */
  children: ReactNode;
  /** Actions under the fields, such as Save */
  footer?: ReactNode;
  /** Level of the title heading (default 2) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * A group of settings: title and description beside the fields when there is room, above them
 * when the section is narrow (container query). A named `<section>`.
 */
export function SettingsSection({
  title,
  description,
  children,
  footer,
  headingLevel = 2,
  className,
}: SettingsSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cx(css.section, className)}>
      <div className={css.sectionInner}>
        <div className={css.intro}>
          {createElement(`h${headingLevel}`, { id: titleId, className: css.sectionTitle }, title)}
          {description && <p className={css.sectionDescription}>{description}</p>}
        </div>
        <div className={css.fields}>
          {children}
          {footer && <div className={css.footer}>{footer}</div>}
        </div>
      </div>
    </section>
  );
}
