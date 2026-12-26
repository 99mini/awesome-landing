import { AnimatePresence, m } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { NUDGE, ORIGIN, showInTopLayer, useFloating, type Placement } from "../lib/floating";
import { tabbables } from "../lib/focus-trap";
import * as css from "./popover.css";
import { useReduceMotion } from "../lib/reduced-motion";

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
  onOpenChange?: (open: boolean) => void;
  className?: string;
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
  onOpenChange,
  className,
  panelClassName,
}: PopoverProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const [inner, setInner] = useState(false);
  const open = controlled ?? inner;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const position = useFloating(open, buttonRef, panelRef, placement, offset);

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
  const placed = position !== null;
  useEffect(() => {
    const panel = panelRef.current;
    if (!placed || !panel) return;
    (tabbables(panel)[0] ?? panel).focus({ preventScroll: true });
  }, [placed]);

  const side = position?.placement ?? placement;
  const nudge = reduce ? { x: 0, y: 0 } : NUDGE[side];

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
      <AnimatePresence>
        {open && (
          <m.dialog
            ref={(el: HTMLDialogElement | null) => {
              panelRef.current = el;
              showInTopLayer(el);
            }}
            popover="manual"
            open
            id={id}
            aria-label={label}
            tabIndex={-1}
            className={cx(css.panel, panelClassName)}
            style={{
              left: position?.x ?? 0,
              top: position?.y ?? 0,
              visibility: position ? "visible" : "hidden",
              transformOrigin: ORIGIN[side],
            }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94, ...nudge }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.94, ...nudge }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.22, bounce: 0.1 }
            }
          >
            {children}
          </m.dialog>
        )}
      </AnimatePresence>
    </>
  );
}
