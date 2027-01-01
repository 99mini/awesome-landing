import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as floating from "../lib/floating-transition.css";
import { showInTopLayer, useFloating, type Placement } from "../lib/floating";
import { tabbables } from "../lib/focus-trap";
import { usePresence } from "../lib/presence";
import { useReduceMotion } from "../lib/reduced-motion";
import * as css from "./popover.css";

export interface PopoverProps {
  /** Content of the button that opens it */
  trigger: ReactNode;
  /** Panel content; may hold links, buttons and fields */
  children: ReactNode;
  /** Accessible name of the panel */
  label: string;
  /** Preferred side; flips when there is no room */
  placement?: Placement;
  /** Distance from the button (px) */
  offset?: number;
  /** Open state (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the button, Esc, a click outside or tabbing out opens or closes it */
  onOpenChange?: (open: boolean) => void;
  /** Class of the button that opens it */
  className?: string;
  /** Class of the panel */
  panelClassName?: string;
}

/**
 * A panel anchored to its button. Opening moves focus into it; Esc, a click outside, or tabbing out closes it
 * and focus returns to the button. It grows from the side facing the button and follows it while scrolling.
 */
export function Popover({
  trigger,
  children,
  label,
  placement = "bottom",
  offset = 8,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  className,
  panelClassName,
}: PopoverProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const { present, state } = usePresence(open, panelRef, reduce);
  // 사라지는 동안에도 버튼 옆을 따라간다
  const position = useFloating(present, buttonRef, panelRef, placement, offset);

  const setOpen = (next: boolean) => {
    if (controlled === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const latest = useRef(setOpen);
  useEffect(() => {
    latest.current = setOpen;
  });

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;

    const close = (returnFocus: boolean) => {
      latest.current(false);
      if (returnFocus) buttonRef.current?.focus({ preventScroll: true });
    };
    const onKey = (e: KeyboardEvent) => {
      const focused = document.activeElement;
      if (e.key !== "Escape" || !panelRef.current?.contains(focused)) return;
      // 검색어가 든 콤보박스(Combobox.Input)에서는 Esc 가 먼저 검색어를 지운다 — 비어 있을 때 닫는다
      if (focused instanceof HTMLInputElement && focused.role === "combobox" && focused.value)
        return;
      // 패널만 닫고, 바깥 모달은 그대로
      e.stopImmediatePropagation();
      close(true);
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) close(false);
    };
    // Tab 으로 패널을 벗어나면 닫는다 (모달이 아니므로 가두지 않는다)
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next && !panelRef.current?.contains(next) && !buttonRef.current?.contains(next))
        close(false);
    };
    addEventListener("keydown", onKey, { capture: true });
    addEventListener("pointerdown", onDown);
    panel?.addEventListener("focusout", onFocusOut);
    return () => {
      removeEventListener("keydown", onKey, { capture: true });
      removeEventListener("pointerdown", onDown);
      panel?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  // 열면 안의 첫 요소로, 없으면 패널로 — 위치를 잰 뒤에(그 전에는 visibility: hidden 이라 포커스를 받지 못한다)
  // 사라지는 중에 다시 열어도 포커스를 옮긴다
  const placed = open && position !== null;
  useEffect(() => {
    const panel = panelRef.current;
    if (!placed || !panel) return;
    (tabbables(panel)[0] ?? panel).focus({ preventScroll: true });
  }, [placed]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={cx(css.trigger, className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>
      {present && (
        <dialog
          ref={(el) => {
            panelRef.current = el;
            showInTopLayer(el);
          }}
          popover="manual"
          open
          id={id}
          aria-label={label}
          tabIndex={-1}
          data-state={state}
          data-side={position?.placement ?? placement}
          className={cx(css.panel, floating.transition, reduce && floating.still, panelClassName)}
          style={{
            left: position?.x ?? 0,
            top: position?.y ?? 0,
            visibility: position ? "visible" : "hidden",
          }}
        >
          {children}
        </dialog>
      )}
    </>
  );
}
