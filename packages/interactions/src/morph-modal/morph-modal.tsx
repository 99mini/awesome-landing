import { AnimatePresence, m } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as css from "./morph-modal.css";
import { cx } from "../lib/cx";
import { trapTab } from "../lib/focus-trap";
import { useReduceMotion } from "../lib/reduced-motion";

export interface MorphModalLabels {
  /** Text of the close button (also its accessible name) */
  close: string;
}

const LABELS: MorphModalLabels = { close: "Close" };

export interface MorphModalProps {
  /** Card content shown while closed */
  preview: ReactNode;
  /** Panel content shown while open */
  children: ReactNode;
  /** Accessible name of the dialog */
  label: string;
  /** Open state (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the card, the close button, Esc or the backdrop opens or closes it */
  onOpenChange?: (open: boolean) => void;
  /** Morph duration (s) */
  duration?: number;
  /** Spring bounce 0 to 1 */
  bounce?: number;
  /**
   * true: opens inside the nearest positioned ancestor (a demo or card grid)
   * false: covers the whole screen
   */
  contained?: boolean;
  /** Class of the card (the button that opens it) */
  className?: string;
  /** Class of the open panel */
  panelClassName?: string;
  /** The layer behind the panel. Full-screen panels render at the end of body, so color it with this */
  backdropClassName?: string;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<MorphModalLabels>;
  /** Class of the close button */
  closeClassName?: string;
}

/** A modal that opens by growing the card into a panel in place (shared layout) */
export function MorphModal({
  preview,
  children,
  label,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  duration = 0.5,
  bounce = 0.15,
  contained = false,
  className,
  panelClassName,
  backdropClassName,
  labels,
  closeClassName,
}: MorphModalProps) {
  const text = { ...LABELS, ...labels };
  const id = useId();
  const reduce = useReduceMotion();
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const setOpen = (next: boolean) => {
    if (controlled === undefined) setInner(next);
    onOpenChange?.(next);
  };
  // 키 처리기는 열릴 때 한 번 붙는다 — 그 뒤에 바뀐 onOpenChange 도 부르도록 최신 것을 둔다
  const latestSetOpen = useRef(setOpen);
  useEffect(() => {
    latestSetOpen.current = setOpen;
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const transition = reduce
    ? { duration: 0 }
    : { type: "spring" as const, visualDuration: duration, bounce };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      // 포커스가 이 패널 밖(예: 그 위에 열린 다른 모달)에 있으면 그쪽의 키다 — 가로채지 않는다
      const layer = layerRef.current;
      if (!layer?.contains(document.activeElement)) return;
      // 화면 전체를 덮을 때는 Tab 이 패널 안에서만 돈다
      if (e.key === "Tab" && !contained) return trapTab(e, layer);
      // 캡처 단계에서 먼저 받아 멈춘다 — 바깥 모달(예: 갤러리)이 같은 Esc 로 함께 닫히지 않도록
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      latestSetOpen.current(false);
    };
    window.addEventListener("keydown", onKey, { capture: true });
    // 화면 전체를 덮을 때는 뒤 페이지가 스크롤되지 않게
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    if (!contained) root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      if (!contained) root.style.overflow = prevOverflow;
    };
  }, [open, contained]);

  function close() {
    setOpen(false);
  }
  const portal = (node: ReactNode) =>
    contained || typeof document === "undefined" ? node : createPortal(node, document.body);

  // 카드는 패널이 완전히 사라진 뒤에 다시 보이므로, 포커스도 그때 돌려준다
  function restoreFocus() {
    triggerRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <m.button
        ref={triggerRef}
        type="button"
        layoutId={`${id}-shell`}
        layoutCrossfade={false}
        transition={transition}
        className={cx(css.trigger, className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <m.span layout="position" className={css.content}>
          {preview}
        </m.span>
      </m.button>

      {/* 화면 전체를 덮을 때는 body 로 꺼낸다 — 조상의 transform·overflow·z-index 에 갇히지 않게.
          (서버 렌더에는 document 가 없고 닫혀 있으므로 꺼낼 것도 없다) */}
      {portal(
        <AnimatePresence onExitComplete={restoreFocus}>
          {open && (
            <m.div
              ref={layerRef}
              className={contained ? css.layerContained : css.layerFixed}
              // 닫히는 동안에는 뒤의 카드를 바로 누를 수 있게
              exit={{ pointerEvents: "none" }}
            >
              <m.div
                className={cx(css.backdrop, backdropClassName)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
                onClick={close}
              />
              <m.dialog
                open
                aria-modal={!contained}
                aria-label={label}
                layoutId={`${id}-shell`}
                layoutCrossfade={false}
                transition={transition}
                className={cx(css.panel, panelClassName)}
              >
                <m.div
                  layout="position"
                  className={css.content}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: reduce ? 0 : duration * 0.4 } }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                >
                  {children}
                </m.div>
                <button
                  ref={closeRef}
                  type="button"
                  className={cx(css.close, closeClassName)}
                  onClick={close}
                >
                  {text.close}
                </button>
              </m.dialog>
            </m.div>
          )}
        </AnimatePresence>,
      )}
    </>
  );
}
