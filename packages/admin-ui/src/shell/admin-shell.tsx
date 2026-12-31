import { useId, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import * as css from "./admin-shell.css";
import { SidebarCollapsedContext } from "./sidebar-context";

export interface AdminShellLabels {
  /** Link that jumps over the header and the sidebar */
  skipToContent: string;
  /** Button that shows the sidebar on narrow screens */
  menu: string;
  /** Button that narrows the sidebar to icons on wide screens (with `collapsible`) */
  collapseSidebar: string;
  /** The same button while the sidebar is narrowed */
  expandSidebar: string;
}

const LABELS: AdminShellLabels = {
  skipToContent: "Skip to content",
  menu: "Menu",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
};

export interface AdminShellProps {
  /** Start of the header, such as a logo or the product name */
  brand?: ReactNode;
  /** Rest of the header, such as search or the account menu */
  header?: ReactNode;
  /** Usually an `AdminNav` */
  sidebar: ReactNode;
  /** The page; rendered in `<main>` */
  children: ReactNode;
  /** Whether the sidebar is shown on narrow screens (controlled); wide screens always show it */
  menuOpen?: boolean;
  /** Starting state when `menuOpen` is not given (uncontrolled, default closed) */
  defaultMenuOpen?: boolean;
  /** Called when the menu button or Esc opens or closes the sidebar */
  onMenuOpenChange?: (open: boolean) => void;
  /**
   * Adds a button at the end of the sidebar that narrows it to a rail of icons on wide screens.
   * Give every `AdminNav` item an `icon`; items without one show their first letter. Link names
   * stay whole for screen readers
   */
  collapsible?: boolean;
  /** Whether the sidebar is narrowed to icons on wide screens (controlled, with `collapsible`) */
  sidebarCollapsed?: boolean;
  /** Starting state when `sidebarCollapsed` is not given (uncontrolled, default wide) */
  defaultSidebarCollapsed?: boolean;
  /** Called when the button narrows or widens the sidebar; save it to keep the choice */
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  /** Text the shell writes itself. Pass them to translate */
  labels?: Partial<AdminShellLabels>;
  /** Class of the root element */
  className?: string;
  /** Class of the `<header>` */
  headerClassName?: string;
  /** Class of the sidebar */
  sidebarClassName?: string;
  /** Class of `<main>` */
  mainClassName?: string;
  /** Class of the button that shows the sidebar on narrow screens */
  menuButtonClassName?: string;
}

/**
 * Page frame for an admin app: a header, a sidebar and the main area, with a skip link.
 * Below 960px the sidebar folds behind a menu button; it closes again on Esc or when a link in it is followed.
 */
export function AdminShell({
  brand,
  header,
  sidebar,
  children,
  menuOpen,
  defaultMenuOpen = false,
  onMenuOpenChange,
  collapsible = false,
  sidebarCollapsed,
  defaultSidebarCollapsed = false,
  onSidebarCollapsedChange,
  labels: labelOverrides,
  className,
  headerClassName,
  sidebarClassName,
  mainClassName,
  menuButtonClassName,
}: AdminShellProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const [open, setOpen] = useControllable(menuOpen, defaultMenuOpen, onMenuOpenChange);
  const [collapsedState, setCollapsed] = useControllable(
    sidebarCollapsed,
    defaultSidebarCollapsed,
    onSidebarCollapsedChange,
  );
  const collapsed = collapsible && collapsedState;
  const id = useId();
  const sidebarId = `${id}-sidebar`;
  const mainId = `${id}-main`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  // 메뉴 버튼이 보일 때만 접힌 화면이다 — 넓은 화면에서는 닫기가 할 일이 없다
  const folded = () => buttonRef.current?.checkVisibility() ?? false;

  return (
    <div className={cx(css.root, className)} data-sidebar-collapsed={collapsed || undefined}>
      {/* 해시로 이동하면 앱 라우터가 주소를 받거나 포커스가 옮겨지지 않는다 — 직접 옮긴다 */}
      <a
        href={`#${mainId}`}
        className={css.skipLink}
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById(mainId);
          main?.focus();
          main?.scrollIntoView({ block: "start" });
        }}
      >
        {labels.skipToContent}
      </a>
      <header className={cx(css.header, headerClassName)}>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={sidebarId}
          className={cx(css.menuButton, menuButtonClassName)}
          onClick={() => setOpen(!open)}
        >
          {labels.menu}
        </button>
        {brand}
        {header && <div className={css.headerEnd}>{header}</div>}
      </header>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 안의 링크·키 입력을 받아 접을 뿐, 스스로는 조작 대상이 아니다 */}
      <div
        id={sidebarId}
        data-open={open || undefined}
        className={cx(css.sidebar, sidebarClassName)}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open || !folded()) return;
          setOpen(false);
          buttonRef.current?.focus();
        }}
        onClick={(event) => {
          if (open && folded() && (event.target as Element).closest("a[href]")) setOpen(false);
        }}
      >
        <SidebarCollapsedContext.Provider value={collapsed}>
          {sidebar}
        </SidebarCollapsedContext.Provider>
        {collapsible && (
          // 넓은 화면에서만 보인다 — 좁으면 메뉴 버튼이 사이드바를 연다
          <button
            type="button"
            className={css.collapseButton}
            onClick={() => setCollapsed(!collapsedState)}
          >
            <span aria-hidden="true" className={css.collapseMark} />
            <span className={css.collapseText}>
              {collapsed ? labels.expandSidebar : labels.collapseSidebar}
            </span>
          </button>
        )}
      </div>
      <main id={mainId} tabIndex={-1} className={cx(css.main, mainClassName)}>
        {children}
      </main>
    </div>
  );
}
