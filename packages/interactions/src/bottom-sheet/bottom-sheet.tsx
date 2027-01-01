import { AnimatePresence, m, useDragControls, useMotionValue, type PanInfo } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { assignInlineVars } from "@vanilla-extract/dynamic";
import { createPortal } from "react-dom";
import { cx } from "../lib/cx";
import { trapTab } from "../lib/focus-trap";
import * as css from "./bottom-sheet.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface BottomSheetLabels {
  /** Accessible name of the close button */
  close: string;
  /** Accessible name of the drag handle (also resizes with ↑/↓) */
  handle: string;
}

const LABELS: BottomSheetLabels = { close: "Close", handle: "Resize sheet" };

export interface BottomSheetProps {
  /** Whether the sheet is shown; always controlled */
  open: boolean;
  /** Called with `false` on Esc, the close button, a press on the backdrop or a drag down */
  onOpenChange: (open: boolean) => void;
  /** Accessible name of the sheet */
  label: string;
  /** Content of the sheet; it scrolls when taller than the sheet */
  children: ReactNode;
  /** Heights it rests at, as fractions of the screen (or of the container when contained), ascending */
  snapPoints?: readonly number[];
  /** Index of the snap point it rests at (controlled); setting it moves the sheet there */
  snap?: number;
  /** Index of the snap point it opens at when `snap` is not given (uncontrolled, 0) */
  defaultSnap?: number;
  /** Called with the index of the snap point after a drag, ↑/↓ or a press on the handle moves it */
  onSnapChange?: (snap: number) => void;
  /** @deprecated Use `defaultSnap`, like the other components' `default*` props. Removed in 1.0 */
  initialSnap?: number;
  /** Time to settle (s) */
  duration?: number;
  /** true: inside the nearest positioned ancestor / false: the whole screen */
  contained?: boolean;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<BottomSheetLabels>;
  /** The sheet */
  className?: string;
  /** Class of the layer behind the sheet */
  backdropClassName?: string;
  /** Class of the drag handle (also a button that moves between snap points) */
  handleClassName?: string;
  /** Class of the close button */
  closeClassName?: string;
}

const SNAP_POINTS = [0.5, 0.9] as const;

/** Fraction of the lowest height to drag past before releasing closes it */
const CLOSE_PAST = 0.5;

/**
 * A sheet that rises from the bottom and rests at snap heights. Drag the handle to resize, flick down to close.
 * Without dragging: ↑/↓ on the handle resize it, Esc, the close button or a click outside close it.
 * It moves with transform only; focus stays inside while it is open and returns to where it was.
 */
export function BottomSheet({
  open,
  onOpenChange,
  label,
  children,
  snapPoints = SNAP_POINTS,
  snap,
  defaultSnap,
  onSnapChange,
  initialSnap,
  duration = 0.35,
  contained = false,
  labels,
  className,
  backdropClassName,
  handleClassName,
  closeClassName,
}: BottomSheetProps) {
  const portal = (node: ReactNode) =>
    contained || typeof document === "undefined" ? node : createPortal(node, document.body);
  // 열기 직전의 포커스 — 닫힌 뒤 돌려준다
  const [returnTo, setReturnTo] = useState<HTMLElement | null>(null);
  if (open && returnTo === null && typeof document !== "undefined") {
    setReturnTo(document.activeElement as HTMLElement | null);
  }

  return portal(
    <AnimatePresence
      onExitComplete={() => {
        returnTo?.focus({ preventScroll: true });
        setReturnTo(null);
      }}
    >
      {open && (
        <Sheet
          key="sheet"
          {...{
            onOpenChange,
            label,
            children,
            snapPoints,
            snap,
            onSnapChange,
            duration,
            contained,
          }}
          defaultSnap={defaultSnap ?? initialSnap ?? 0}
          {...{ labels, className, backdropClassName, handleClassName, closeClassName }}
        />
      )}
    </AnimatePresence>,
  );
}

function Sheet({
  onOpenChange,
  label,
  children,
  snapPoints,
  snap: controlledSnap,
  defaultSnap,
  onSnapChange,
  duration,
  contained,
  labels,
  className,
  backdropClassName,
  handleClassName,
  closeClassName,
}: Omit<
  BottomSheetProps,
  "open" | "snapPoints" | "defaultSnap" | "initialSnap" | "duration" | "contained"
> & {
  snapPoints: readonly number[];
  defaultSnap: number;
  duration: number;
  contained: boolean;
}) {
  const text = { ...LABELS, ...labels };
  const reduce = useReduceMotion();
  const layerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [area, setArea] = useState(0);
  const [innerSnap, setInnerSnap] = useState(defaultSnap);
  const snap = Math.max(0, Math.min(controlledSnap ?? innerSnap, snapPoints.length - 1));
  // 같은 높이로 돌아갈 때도 다시 움직이도록 (animate 참고)
  const [flip, setFlip] = useState(false);
  const y = useMotionValue(0);
  const controls = useDragControls();
  const dragged = useRef(false);

  const top = snapPoints.at(-1) ?? 1;
  const offsetAt = (i: number) => area * (top - (snapPoints[i] ?? top));
  const close = () => onOpenChange(false);

  // 시트가 놓일 영역의 높이 — 칠하기 전에 재서 첫 프레임부터 제자리에서 올라온다
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const measure = () => setArea(layer.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);

  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });

  // 시트는 영역을 잰 뒤에 그려지므로, 포커스도 그때 옮긴다
  const ready = area > 0;
  useEffect(() => {
    if (ready) sheetRef.current?.focus({ preventScroll: true });
  }, [ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const layer = layerRef.current;
      if (!layer?.contains(document.activeElement)) return;
      if (e.key === "Tab" && !contained) return trapTab(e, layer);
      if (e.key !== "Escape") return;
      // 바깥 모달(예: 갤러리)이 같은 Esc 로 함께 닫히지 않게
      e.stopImmediatePropagation();
      latest.current();
    };
    addEventListener("keydown", onKey, { capture: true });
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    if (!contained) root.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey, { capture: true });
      if (!contained) root.style.overflow = prevOverflow;
    };
  }, [contained]);

  function settle(next: number) {
    if (controlledSnap === undefined) setInnerSnap(next);
    onSnapChange?.(next);
    setFlip((f) => !f);
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    // 손을 뗀 속도만큼 조금 더 간 자리에서 가장 가까운 높이로
    const projected = y.get() + info.velocity.y * 0.15;
    const lowest = offsetAt(0);
    if (projected > lowest + area * (snapPoints[0] ?? 0) * CLOSE_PAST) return close();
    let nearest = 0;
    for (const [i] of snapPoints.entries()) {
      if (Math.abs(offsetAt(i) - projected) < Math.abs(offsetAt(nearest) - projected)) nearest = i;
    }
    settle(nearest);
  }

  function onHandleKey(e: ReactKeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    e.stopPropagation();
    settle(Math.max(0, Math.min(snapPoints.length - 1, snap + (e.key === "ArrowUp" ? 1 : -1))));
  }

  const transition = reduce
    ? { duration: 0 }
    : { type: "spring" as const, visualDuration: duration, bounce: 0.12 };
  const hidden = area * top;

  return (
    <div ref={layerRef} className={contained ? css.layerContained : css.layerFixed}>
      <m.div
        className={cx(css.backdrop, backdropClassName)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        onClick={close}
      />
      {area > 0 && (
        <m.dialog
          ref={sheetRef}
          open
          aria-modal={!contained}
          aria-label={label}
          tabIndex={-1}
          className={cx(css.sheet, className)}
          style={{ y, ...assignInlineVars({ [css.heightVar]: String(top) }) }}
          initial={{ y: hidden }}
          // Motion 은 목표가 전과 같으면 움직이지 않는다 — 끌었다 같은 높이로 돌아갈 때도 움직이도록
          // 매번 0.01px 다른 목표를 준다 (보이지 않는 차이)
          animate={{ y: offsetAt(snap) + (flip ? 0.01 : 0) }}
          exit={{ y: hidden }}
          transition={transition}
          drag="y"
          dragListener={false}
          dragControls={controls}
          dragConstraints={{ top: 0, bottom: hidden }}
          dragElastic={{ top: 0.08, bottom: 0 }}
          dragMomentum={false}
          // 끌기가 시작되면(몇 px 움직인 뒤) 표시 — 손을 뗄 때 따라오는 click 을 "다음 높이로"로 읽지 않게
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={onDragEnd}
        >
          <div className={css.header}>
            <button
              type="button"
              className={cx(css.handle, handleClassName)}
              aria-label={text.handle}
              onPointerDown={(e) => {
                dragged.current = false;
                controls.start(e);
              }}
              onKeyDown={onHandleKey}
              // 누르기만 하면 다음 높이로 (끌었을 때는 무시)
              onClick={() => {
                if (!dragged.current) settle((snap + 1) % snapPoints.length);
              }}
            >
              <span className={css.grip} aria-hidden />
            </button>
            <button type="button" className={cx(css.close, closeClassName)} onClick={close}>
              {text.close}
            </button>
          </div>
          <div
            className={css.content}
            style={assignInlineVars({ [css.restVar]: `${offsetAt(snap)}px` })}
          >
            {children}
          </div>
        </m.dialog>
      )}
    </div>
  );
}
