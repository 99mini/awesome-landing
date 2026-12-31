import { createElement, useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import * as css from "./panel.css";

export interface PanelProps {
  /** Heading of the panel; also its accessible name */
  title: ReactNode;
  description?: ReactNode;
  /** Controls at the end of the heading row, such as a period select or a link */
  actions?: ReactNode;
  children: ReactNode;
  /** Heading level of the title (2) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Turns the title into a button that shows and hides the body (disclosure) */
  collapsible?: boolean;
  /** Whether a collapsible panel's body shows (controlled) */
  open?: boolean;
  /** Whether a collapsible panel's body shows at first (default true: open) */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Class of the root `<section>` */
  className?: string;
  /** Class of the heading, like `titleClassName` on PageHeader */
  titleClassName?: string;
  /** Class of the body around `children` */
  bodyClassName?: string;
}

/** A titled section of a dashboard page, named by its heading. With `collapsible`, the title shows and hides the body. */
export function Panel({
  title,
  description,
  actions,
  children,
  headingLevel = 2,
  collapsible = false,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  className,
  titleClassName,
  bodyClassName,
}: PanelProps) {
  const id = useId();
  const bodyId = useId();
  const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);
  const shown = !collapsible || open;
  return (
    <section
      aria-labelledby={id}
      className={cx(css.root, className)}
      data-open={collapsible ? String(open) : undefined}
    >
      <div className={css.head}>
        <div className={css.text}>
          {createElement(
            `h${headingLevel}`,
            { id, className: cx(css.title, titleClassName) },
            collapsible ? (
              <button
                type="button"
                className={css.toggle}
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => setOpen(!open)}
              >
                <span aria-hidden="true" className={css.mark} />
                {title}
              </button>
            ) : (
              title
            ),
          )}
          {description && <p className={css.description}>{description}</p>}
        </div>
        {actions && <div className={css.actions}>{actions}</div>}
      </div>
      <div id={bodyId} hidden={!shown} className={cx(css.body, bodyClassName)}>
        {children}
      </div>
    </section>
  );
}
