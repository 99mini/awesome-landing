import { useId, type MouseEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./admin-nav.css";

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  /** Decorative; hidden from screen readers */
  icon?: ReactNode;
  /** Shown after the label, such as a count; read as part of the link */
  badge?: ReactNode;
}

export interface AdminNavSection {
  id: string;
  /** Heading over the section's links; leave out for an untitled first section */
  label?: string;
  items: readonly AdminNavItem[];
}

export interface AdminNavProps {
  /** Accessible name of the navigation landmark */
  label: string;
  sections: readonly AdminNavSection[];
  /** Id of the item for the current page (`aria-current="page"`) */
  current?: string;
  /**
   * Called when a link is clicked. Links work on their own; call `event.preventDefault()` here to
   * navigate with your router instead.
   */
  onNavigate?: (item: AdminNavItem, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  linkClassName?: string;
}

/** Sidebar navigation in titled sections of links. */
export function AdminNav({
  label,
  sections,
  current,
  onNavigate,
  className,
  linkClassName,
}: AdminNavProps) {
  const id = useId();
  return (
    <nav aria-label={label} className={cx(css.root, className)}>
      {sections.map((section) => {
        const headingId = `${id}-${section.id}`;
        return (
          <div key={section.id} className={css.section}>
            {section.label && (
              <p id={headingId} className={css.heading}>
                {section.label}
              </p>
            )}
            <ul aria-labelledby={section.label ? headingId : undefined} className={css.list}>
              {section.items.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={item.id === current ? "page" : undefined}
                    className={cx(css.link, linkClassName)}
                    onClick={(event) => onNavigate?.(item, event)}
                  >
                    {item.icon && (
                      <span aria-hidden="true" className={css.icon}>
                        {item.icon}
                      </span>
                    )}
                    <span className={css.label}>{item.label}</span>
                    {item.badge !== undefined && <span className={css.badge}>{item.badge}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
