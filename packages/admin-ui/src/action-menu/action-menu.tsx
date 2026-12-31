import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useControllable } from "../lib/use-controllable";
import { cx } from "../lib/cx";
import * as css from "./action-menu.css";

export interface ActionMenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  /** Stays focusable but does nothing (`aria-disabled`) */
  disabled?: boolean;
  /** `danger` for actions that cannot be undone; set as `data-tone` for styling */
  tone?: "danger";
  /** A separator goes between neighbouring items whose groups differ, e.g. to set dangerous actions apart */
  group?: string;
}

export interface ActionMenuProps {
  /** Name of the button and the menu, e.g. "Actions for ORD-2001" */
  label: string;
  items: readonly ActionMenuItem[];
  /** Button content (default "⋯"); the button keeps `label` as its name */
  trigger?: ReactNode;
  /** Whether the menu is open (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the button, a key, an item or a press outside opens or closes the menu */
  onOpenChange?: (open: boolean) => void;
  /** Class of the button */
  className?: string;
  /** Class of the menu that opens, like `panelClassName` elsewhere */
  panelClassName?: string;
  /** @deprecated Use `panelClassName`. Removed in 1.0 */
  menuClassName?: string;
}

const GAP = 4;
const EDGE = 8;

/**
 * A button that opens a menu of actions, such as a table row's "⋯". Enter, Space or ↓ opens it on the
 * first item (↑ on the last); ↑/↓, Home/End and typing a letter move; Enter runs an item; Esc closes and
 * returns to the button. The menu sits in the top layer, so scroll boxes never clip it.
 */
export function ActionMenu({
  label,
  items,
  trigger = "⋯",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  panelClassName,
  menuClassName,
}: ActionMenuProps) {
  const id = useId();
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // 열 때 어느 항목으로 갈지 (↑ 로 열면 마지막)
  const startAt = useRef<"first" | "last">("first");

  const entries = () => [
    ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
  ];

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };
  // 바깥 누르기 리스너는 열릴 때 한 번 단다 — 그동안 바뀐 onOpenChange 도 부르게 최신 close 를 읽는다
  const latestClose = useRef(close);
  useEffect(() => {
    latestClose.current = close;
  });

  // 버튼 옆에 둔다: 글 방향의 끝(왼→오 문서는 오른쪽, 오→왼 문서는 왼쪽)을 맞추고, 아래에 자리가 없으면 위로, 화면 밖으로 나가지 않게
  const place = () => {
    const button = buttonRef.current;
    const menu = menuRef.current;
    if (!button || !menu) return;
    const anchor = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = menu;
    const rtl = getComputedStyle(button).direction === "rtl";
    const start = rtl ? anchor.left : anchor.right - width;
    const left = Math.min(Math.max(EDGE, start), innerWidth - width - EDGE);
    const below = anchor.bottom + GAP;
    const above = anchor.top - GAP - height;
    const top = below + height > innerHeight - EDGE && above >= EDGE ? above : below;
    menu.style.left = `${Math.max(EDGE, left)}px`;
    menu.style.top = `${top}px`;
  };

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    if (!open) {
      if (menu.matches(":popover-open")) menu.hidePopover();
      return;
    }
    menu.showPopover();
    place();
    const list = entries();
    (startAt.current === "last" ? list.at(-1) : list[0])?.focus();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- place 는 ref 만 읽는다, 열림이 바뀔 때만
  }, [open]);

  // 열려 있는 동안: 스크롤 · 창 크기를 따라가고, 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return;
    const follow = () => place();
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target))
        latestClose.current(false);
    };
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      removeEventListener("pointerdown", onDown);
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- place 는 ref 만, 닫기는 latestClose 로
  }, [open]);

  const openAt = (where: "first" | "last") => {
    startAt.current = where;
    setOpen(true);
  };

  const onButtonKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openAt(event.key === "ArrowUp" ? "last" : "first");
    }
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = entries();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const go = (next: number) => {
      event.preventDefault();
      list[(next + list.length) % list.length]?.focus();
    };
    if (event.key === "ArrowDown") go(index + 1);
    else if (event.key === "ArrowUp") go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(list.length - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab") close(false);
    else if (event.key.length === 1 && /\S/.test(event.key)) {
      // 첫 글자로 찾기 — 지금 항목 다음부터 돈다
      const letter = event.key.toLowerCase();
      const order = [...list.slice(index + 1), ...list.slice(0, index + 1)];
      const match = order.find((el) => el.textContent?.trim().toLowerCase().startsWith(letter));
      if (match) {
        event.preventDefault();
        match.focus();
      }
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        className={cx(css.trigger, className)}
        onClick={() => (open ? close(false) : openAt("first"))}
        onKeyDown={onButtonKey}
      >
        {trigger}
      </button>
      <div
        ref={menuRef}
        id={id}
        role="menu"
        tabIndex={-1}
        aria-label={label}
        popover="manual"
        className={cx(css.menu, panelClassName, menuClassName)}
        onKeyDown={onMenuKey}
      >
        {items.map((item, index) => (
          <Fragment key={item.id}>
            {/* 묶음이 바뀌는 자리에 구분선 — 키보드 이동은 menuitem 만 오가므로 건너뛴다 */}
            {index > 0 && item.group !== items[index - 1]?.group && (
              <hr className={css.separator} />
            )}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled || undefined}
              data-tone={item.tone}
              className={css.item}
              onClick={() => {
                if (item.disabled) return;
                close(true);
                item.onSelect();
              }}
            >
              {item.label}
            </button>
          </Fragment>
        ))}
      </div>
    </>
  );
}
