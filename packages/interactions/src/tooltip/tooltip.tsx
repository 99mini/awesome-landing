import { AnimatePresence, m } from "motion/react";
import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import { NUDGE, ORIGIN, showInTopLayer, useFloating, type Placement } from "../lib/floating";
import * as css from "./tooltip.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface TooltipProps {
  /** The element it describes; it gets `aria-describedby`. Use one focusable element (a button or link) */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Short text. For interactive content use Popover */
  content: ReactNode;
  /** Preferred side; flips when there is no room */
  placement?: Placement;
  /** Wait before showing on hover (ms). Focus shows at once */
  delay?: number;
  /** Distance from the anchor (px) */
  offset?: number;
  className?: string;
}

/**
 * A short description shown on hover, focus or tap. It stays while the pointer moves onto it,
 * hides with Esc (WCAG 1.4.13), and follows its anchor while scrolling.
 */
export function Tooltip({
  children,
  content,
  placement = "top",
  delay = 400,
  offset = 8,
  className,
}: TooltipProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  // 감싸개는 display: contents 라 상자가 없다 — 자리는 안의 요소로 잰다
  const [target] = useState(() => ({
    get current() {
      return (anchorRef.current?.firstElementChild as HTMLElement | null) ?? null;
    },
  }));
  const position = useFloating(open, target, tipRef, placement, offset);

  const show = (wait = 0) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  };
  // 포인터가 말풍선으로 옮겨 가는 사이에 닫히지 않게 조금 기다린다
  const hide = (wait = 0) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), wait);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // 말풍선만 닫고, 바깥 모달은 그대로
      e.stopImmediatePropagation();
      setOpen(false);
    };
    // 터치로 연 것은 다른 곳을 누르면 닫는다
    const onDown = (e: PointerEvent) => {
      if (!anchorRef.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener("keydown", onKey, { capture: true });
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey, { capture: true });
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const side = position?.placement ?? placement;
  const nudge = reduce ? { x: 0, y: 0 } : NUDGE[side];

  return (
    <>
      {/* 이벤트만 받는 감싸개 — 레이아웃에는 영향이 없다 */}
      <span
        ref={anchorRef}
        className={css.anchor}
        onPointerEnter={(e) => e.pointerType === "mouse" && show(delay)}
        onPointerLeave={(e) => e.pointerType === "mouse" && hide(100)}
        onPointerDown={(e) => e.pointerType !== "mouse" && show()}
        onFocus={() => show()}
        onBlur={() => hide()}
      >
        {cloneElement(children, { "aria-describedby": open ? id : undefined })}
      </span>
      <AnimatePresence>
        {open && (
          <m.div
            ref={(el: HTMLDivElement | null) => {
              tipRef.current = el;
              showInTopLayer(el);
            }}
            popover="manual"
            id={id}
            role="tooltip"
            className={cx(css.tip, className)}
            // 처음 잰 위치가 나오기 전에는 보이지 않게
            style={{
              left: position?.x ?? 0,
              top: position?.y ?? 0,
              visibility: position ? "visible" : "hidden",
              transformOrigin: ORIGIN[side],
            }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.96, ...nudge }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.96, ...nudge }}
            transition={{ duration: reduce ? 0 : 0.14 }}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => hide(100)}
          >
            {content}
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
