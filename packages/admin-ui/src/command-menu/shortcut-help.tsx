import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import { formatShortcut, useShortcuts, type Shortcut, type ShortcutKeyNames } from "./shortcuts";
import * as css from "./shortcut-help.css";

/** One row of the list; an `AdminCommand` fits, and its `children` are listed too */
export interface ShortcutHelpItem {
  /** What the shortcut does */
  label: string;
  /** Keys, written like `mod+k` or `g o`; items without one are skipped */
  shortcut?: Shortcut;
  /** Items with the same group are listed under one heading */
  group?: string;
  /** Listed too, under the parent's group unless they have their own */
  children?: readonly ShortcutHelpItem[];
}

export interface ShortcutHelpLabels {
  /** Heading of the dialog */
  title: string;
  /** Name of the close button */
  close: string;
  /** Heading of items without a group */
  ungrouped: string;
}

const LABELS: ShortcutHelpLabels = {
  title: "Keyboard shortcuts",
  close: "Close",
  ungrouped: "General",
};

export interface ShortcutHelpProps {
  /** Items without a `shortcut` are skipped */
  shortcuts: readonly ShortcutHelpItem[];
  /** Opens the list from anywhere on the page, except while typing (default `?`; false turns it off) */
  hotkey?: Shortcut | false;
  /** How the modifier keys are written outside Apple devices, such as `{ ctrl: "Strg" }` */
  keyNames?: Partial<ShortcutKeyNames>;
  /** Whether the list is shown (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the hotkey opens it, or Esc, the close button or a press on the backdrop closes it */
  onOpenChange?: (open: boolean) => void;
  /** Text the dialog writes itself. Pass them to translate */
  labels?: Partial<ShortcutHelpLabels>;
  /** Class of the `<dialog>` element */
  className?: string;
  /** Class of the panel inside the dialog, around the heading and the list */
  panelClassName?: string;
  /** Class of the scrolling body around the list */
  bodyClassName?: string;
}

// 하위 명령은 묶음이 없으면 부모의 묶음을 따른다
function flatten(items: readonly ShortcutHelpItem[], parent?: string): ShortcutHelpItem[] {
  return items.flatMap((item) => {
    const group = item.group ?? parent;
    return [{ ...item, group }, ...flatten(item.children ?? [], group)];
  });
}

/**
 * Lists the page's keyboard shortcuts in a modal `<dialog>`, grouped, with keys shown for the
 * device (⌘ on Apple, Ctrl elsewhere). Opens with `?` by default.
 */
export function ShortcutHelp({
  shortcuts,
  hotkey = "?",
  keyNames,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  labels: labelOverrides,
  className,
  panelClassName,
  bodyClassName,
}: ShortcutHelpProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useShortcuts(
    hotkey ? [{ id: "help", shortcut: hotkey }] : [],
    () => setOpen(true),
    hotkey !== false && !open,
  );

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // 처음 나온 순서대로 묶는다
  const groups = new Map<string, { label: string; shortcut: Shortcut }[]>();
  for (const item of flatten(shortcuts)) {
    if (!item.shortcut) continue;
    const group = item.group ?? labels.ungrouped;
    groups.set(group, [
      ...(groups.get(group) ?? []),
      { label: item.label, shortcut: item.shortcut },
    ]);
  }

  let body: ReactNode = null;
  if (open)
    body = [...groups].map(([group, rows]) => (
      <div key={group} className={css.group}>
        <h3 className={css.groupTitle}>{group}</h3>
        <dl className={css.list}>
          {rows.map((row) => (
            <div key={`${row.label}-${row.shortcut}`} className={css.row}>
              <dt>{row.label}</dt>
              <dd className={css.keys}>
                <kbd className={css.kbd}>{formatShortcut(row.shortcut, keyNames)}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    ));

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 배경 누르기는 편의, 키보드는 Esc 로 닫는다
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cx(css.root, className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        setOpen(false);
      }}
      onClose={() => {
        if (open) setOpen(false);
      }}
      // 배경(다이얼로그 자신)을 누르면 닫는다 — 읽기만 하는 창이라 잃을 것이 없다
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className={cx(css.panel, panelClassName)}>
        <div className={css.head}>
          <h2 id={titleId} className={css.title}>
            {labels.title}
          </h2>
          <button type="button" className={css.close} onClick={() => setOpen(false)}>
            {labels.close}
          </button>
        </div>
        <div className={cx(css.body, bodyClassName)}>{body}</div>
      </div>
    </dialog>
  );
}
