import type { MouseEvent } from "react";
import { cx } from "../lib/cx";
import * as css from "./breadcrumbs.css";

export interface BreadcrumbsItem {
  label: string;
  /** Leave out for the current page, which is always the last item */
  href?: string;
}

/** @deprecated Use `BreadcrumbsItem`, named after `Breadcrumbs` like the other item types. Removed in 1.0 */
export type BreadcrumbItem = BreadcrumbsItem;

export interface BreadcrumbsProps {
  items: readonly BreadcrumbsItem[];
  /** Accessible name of the navigation landmark */
  label?: string;
  /** Called when a link is clicked; call `event.preventDefault()` to navigate with your router */
  onNavigate?: (item: BreadcrumbsItem, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

/** Trail of links to the current page. The last item is the current page (`aria-current="page"`). */
export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  onNavigate,
  className,
}: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={cx(css.root, className)}>
      <ol className={css.list}>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${item.label}`} className={css.item}>
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              ) : (
                <a
                  href={item.href}
                  className={css.link}
                  onClick={(event) => onNavigate?.(item, event)}
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
