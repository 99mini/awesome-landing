import { useContext, useId, type MouseEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./admin-nav.css";
import { SidebarCollapsedContext } from "./sidebar-context";

export interface AdminNavItem {
  /** Unique key of the item; `current` names it */
  id: string;
  /** Text of the link */
  label: string;
  /** Where the link goes */
  href: string;
  /** Decorative; hidden from screen readers */
  icon?: ReactNode;
  /** Shown after the label, such as a count; read as part of the link */
  badge?: ReactNode;
}

export interface AdminNavSection {
  /** Unique key of the section */
  id: string;
  /** Heading over the section's links; leave out for an untitled first section */
  label?: string;
  /** Links of the section, in the order shown */
  items: readonly AdminNavItem[];
}

export interface AdminNavProps {
  /** Accessible name of the navigation landmark */
  label: string;
  /** Groups of links, in the order shown */
  sections: readonly AdminNavSection[];
  /** Id of the item for the current page (`aria-current="page"`) */
  current?: string;
  /**
   * Called when a link is clicked. Links work on their own; call `event.preventDefault()` here to
   * navigate with your router instead.
   */
  onNavigate?: (item: AdminNavItem, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Class of the `<nav>` element */
  className?: string;
  /** Class of every link */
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
  // 접힌 사이드바에서는 이름이 화면에 없다 — 마우스를 올리면 보이게 title 로 (이름은 링크 글로 이미 읽힌다)
  const collapsed = useContext(SidebarCollapsedContext);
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
                    title={collapsed ? item.label : undefined}
                    className={cx(css.link, linkClassName)}
                    onClick={(event) => onNavigate?.(item, event)}
                  >
                    {item.icon ? (
                      <span aria-hidden="true" className={css.icon}>
                        {item.icon}
                      </span>
                    ) : (
                      // 아이콘이 없으면 접힌 사이드바(AdminShell collapsible)에서 첫 글자로 대신한다
                      <span aria-hidden="true" className={css.initial}>
                        {item.label.slice(0, 1)}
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
