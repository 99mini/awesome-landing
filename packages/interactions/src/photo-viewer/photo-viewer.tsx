import { assignInlineVars } from "@vanilla-extract/dynamic";
import { AnimatePresence, m, type PanInfo } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { createPortal } from "react-dom";
import * as css from "./photo-viewer.css";
import { closedFrame, fit, openFrame, type Frame } from "./geometry";
import { cx } from "../lib/cx";
import { trapTab } from "../lib/focus-trap";
import { useReduceMotion } from "../lib/reduced-motion";

export interface PhotoViewerItem {
  /** Unique within the viewer; also what `activeId` holds */
  id: string;
  /** Name of the photo read by screen readers */
  label: string;
  /** The cell shown in the list */
  thumbnail: ReactNode;
  /** Content when shown large; fills the frame */
  content: ReactNode;
  /** Width ÷ height. Read from the <img> in the cell or the loaded photo when missing */
  aspect?: number;
}

export interface PhotoViewerLabels {
  /** Accessible name of the close button */
  close: string;
  /** Accessible name of the previous button */
  previous: string;
  /** Accessible name of the next button */
  next: string;
  /** Accessible name of the zoom button while not zoomed */
  zoomIn: string;
  /** Accessible name of the zoom button while zoomed */
  zoomOut: string;
  /** position starts at 1 */
  position: (position: number, total: number) => string;
}

const LABELS: PhotoViewerLabels = {
  close: "Close",
  previous: "Previous photo",
  next: "Next photo",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  position: (position, total) => `${position} of ${total}`,
};

export interface PhotoViewerProps {
  /**
   * The photo shown large (controlled), or null when closed. Pair it with onActiveIdChange to keep the open
   * photo in the URL, or to open one from a link.
   */
  activeId?: string | null;
  /** Photo to open once it mounts when `activeId` is not given (uncontrolled, default none) */
  defaultActiveId?: string | null;
  /** Called when the shown photo changes, with null after it closes */
  onActiveIdChange?: (id: string | null) => void;
  /** @deprecated Use `onActiveIdChange`, the pair of `activeId`. Removed in 1.0 */
  onActiveChange?: (id: string | null) => void;
  /** How far a double tap, the zoom button or + zooms in */
  zoomScale?: number;
  /** Photos in order (the ones loaded so far; see `total`) */
  items: readonly PhotoViewerItem[];
  /** Total count when not all items are loaded yet (defaults to items.length) */
  total?: number;
  /** Called on the last photo while total is larger; load the rest and extend items */
  onReachEnd?: () => void;
  /** Time to grow and to slide (s) */
  duration?: number;
  /** Dragging farther than this (px), or flicking, moves to the next photo */
  threshold?: number;
  /** Corner radius when shown large (px) */
  radius?: number;
  /** true: inside the nearest positioned ancestor / false: the whole screen */
  contained?: boolean;
  /** Text the viewer writes itself. Pass them to translate */
  labels?: Partial<PhotoViewerLabels>;
  /** The list (<ul>) */
  className?: string;
  /** Class of each thumbnail button */
  triggerClassName?: string;
  /** Class of the layer behind the open photo */
  backdropClassName?: string;
  /** Close, previous and next buttons */
  controlClassName?: string;
  /** Class of the position counter ("3 of 12") */
  counterClassName?: string;
}

interface Slide {
  direction: number;
  /** Distance one photo travels (px) */
  span: number;
}

/** Sliding between photos; with reduced motion it switches without moving */
const slide = (reduce: boolean) => ({
  enter: ({ direction, span }: Slide) => ({ x: reduce ? 0 : direction * span }),
  center: { x: 0 },
  exit: ({ direction, span }: Slide) => ({ x: reduce ? 0 : -direction * span }),
});

interface Zoom {
  scale: number;
  x: number;
  y: number;
  /** How far it can pan each way (px) */
  bound: { x: number; y: number };
}

const NO_ZOOM: Zoom = { scale: 1, x: 0, y: 0, bound: { x: 0, y: 0 } };

/** How far a zoomed photo can move before its edge shows (px) */
const boundsOf = (frame: HTMLElement, scale: number) => ({
  x: ((scale - 1) * frame.offsetWidth) / 2,
  y: ((scale - 1) * frame.offsetHeight) / 2,
});

const clamp = (value: number, bound: number) => Math.min(Math.max(value, -bound), bound);

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest("input, textarea, select") !== null);

/**
 * A set of photos. The pressed cell grows in place, and you move between photos without closing
 * (←/→, Home/End, buttons, swiping). Closing returns to the cell of the photo shown last; swiping down closes too.
 * Double tap, the zoom button or + / - zoom in and out, and a zoomed photo pans by dragging.
 * It opens from the cell's cropped shape to the photo's own ratio (clip-path + uniform scale), so photos never stretch.
 */
export function PhotoViewer({
  activeId: controlledId,
  defaultActiveId = null,
  onActiveIdChange,
  onActiveChange,
  zoomScale = 2.5,
  items,
  total = items.length,
  onReachEnd,
  duration = 0.4,
  threshold = 80,
  radius = 4,
  contained = false,
  labels,
  className,
  triggerClassName,
  backdropClassName,
  controlClassName,
  counterClassName,
}: PhotoViewerProps) {
  const text = { ...LABELS, ...labels };
  const reduce = useReduceMotion();
  const [activeId, setActiveId] = useState<string | null>(null);
  const notify = (id: string | null) => (onActiveIdChange ?? onActiveChange)?.(id);
  // 처음 한 번만 연다 — 칸의 자리를 재야 하므로 그려진 뒤에
  const initialId = useRef(controlledId === undefined ? defaultActiveId : null);
  /** The photo opened and its cell's shape; only this photo grows out of its cell */
  const [opened, setOpened] = useState<{ id: string; from: Frame } | null>(null);
  /** The cell shape to return to while closing */
  const [closing, setClosing] = useState<Frame | null>(null);
  const [move, setMove] = useState<Slide>({ direction: 1, span: 0 });
  /** Zoom of the photo shown; resets when the photo changes */
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  const zoomed = zoom.scale > 1;
  const frameRef = useRef<HTMLDivElement>(null);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });
  /** Ratios read from loaded photos */
  const [loaded, setLoaded] = useState<Record<string, number>>({});

  const listRef = useRef<HTMLUListElement>(null);
  const layerRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const dragged = useRef(false);

  const index = items.findIndex((item) => item.id === activeId);
  const active = items[index];
  const shown = active !== undefined;
  const count = Math.max(total, items.length);

  const aspectOf = (item: PhotoViewerItem) => item.aspect ?? loaded[item.id] ?? 4 / 3;

  function remember(id: string, img: HTMLImageElement) {
    if (!img.naturalWidth) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    setLoaded((prev) => (prev[id] === aspect ? prev : { ...prev, [id]: aspect }));
  }

  /** The ratio right before showing; reads it from the photo already loaded in the cell when unknown */
  function measureAspect(item: PhotoViewerItem) {
    const img = triggers.current.get(item.id)?.querySelector("img");
    if (item.aspect || loaded[item.id] || !img?.naturalWidth) return aspectOf(item);
    remember(item.id, img);
    return img.naturalWidth / img.naturalHeight;
  }

  /** Where the panel sits: the whole screen or the list's positioned ancestor */
  function area() {
    const parent = contained ? listRef.current?.offsetParent : null;
    return parent?.getBoundingClientRect() ?? new DOMRect(0, 0, innerWidth, innerHeight);
  }

  /** Shape cropped to fit that photo's cell */
  function frameAtTrigger(item: PhotoViewerItem) {
    const trigger = triggers.current.get(item.id);
    const frame = fit(area(), measureAspect(item));
    if (!trigger) return closedFrame(null, frame, radius);
    const corner = Number.parseFloat(getComputedStyle(trigger).borderTopLeftRadius) || 0;
    return closedFrame(trigger.getBoundingClientRect(), frame, corner);
  }

  function open(item: PhotoViewerItem) {
    setClosing(null);
    // 처음 여는 사진은 옆에서 밀려오지 않고 칸에서 커진다
    setMove({ direction: 1, span: 0 });
    setOpened({ id: item.id, from: frameAtTrigger(item) });
    setActiveId(item.id);
    setZoom(NO_ZOOM);
    notify(item.id);
  }

  function close() {
    if (!active || closing) return;
    setZoom(NO_ZOOM);
    setClosing(frameAtTrigger(active));
  }

  function finish() {
    if (activeId) triggers.current.get(activeId)?.focus({ preventScroll: true });
    setActiveId(null);
    setOpened(null);
    setClosing(null);
    notify(null);
  }

  function show(next: number) {
    const item = items[next];
    if (!item || closing || next === index) return;
    setMove({ direction: next > index ? 1 : -1, span: area().width });
    measureAspect(item);
    setOpened(null);
    setActiveId(item.id);
    setZoom(NO_ZOOM);
    notify(item.id);
    // 보고 있는 사진의 칸이 화면 밖이면 데려온다 — 닫을 때 돌아갈 자리가 보이게
    const trigger = triggers.current.get(item.id);
    const box = trigger?.getBoundingClientRect();
    if (!contained && box && (box.top < 0 || box.bottom > innerHeight)) {
      trigger?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }

  /** Zoom toward a point given relative to the frame's center (px), or out when already zoomed */
  function toggleZoom(at = { x: 0, y: 0 }) {
    const frame = frameRef.current;
    if (zoomed || !frame) return setZoom(NO_ZOOM);
    const bound = boundsOf(frame, zoomScale);
    setZoom({
      scale: zoomScale,
      bound,
      // 누른 곳이 가운데로 오게 옮기되, 사진 밖이 보이지 않게
      x: clamp(-at.x * (zoomScale - 1), bound.x),
      y: clamp(-at.y * (zoomScale - 1), bound.y),
    });
  }

  // 두 번 탭(또는 더블클릭) — 브라우저의 더블탭 확대 대신 사진만 확대한다
  function onFramePointerUp(e: ReactPointerEvent) {
    if (dragged.current) return;
    const now = performance.now();
    const prev = lastTap.current;
    lastTap.current = { time: now, x: e.clientX, y: e.clientY };
    if (now - prev.time > 300 || Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 24) return;
    lastTap.current.time = 0;
    const box = e.currentTarget.getBoundingClientRect();
    toggleZoom({
      x: e.clientX - (box.left + box.width / 2),
      y: e.clientY - (box.top + box.height / 2),
    });
  }

  // 리스너는 열고 닫을 때만 걸고, 최신 함수는 ref 로 읽는다
  const latest = useRef({
    close,
    show,
    open,
    finish,
    toggleZoom,
    zoomed,
    onReachEnd,
    index,
    activeId,
    items,
    last: items.length - 1,
  });
  useEffect(() => {
    latest.current = {
      close,
      show,
      open,
      finish,
      toggleZoom,
      zoomed,
      onReachEnd,
      index,
      activeId,
      items,
      last: items.length - 1,
    };
  });

  useEffect(() => {
    const id = initialId.current;
    if (id === null) return;
    const now = latest.current;
    const item = now.items.find((x) => x.id === id);
    if (item) now.open(item);
  }, [latest]);

  // 바깥에서 정한 사진(activeId)을 따른다 — 주소에서 열거나 뒤로 가기로 닫을 때
  useEffect(() => {
    if (controlledId === undefined) return;
    const now = latest.current;
    if (controlledId === now.activeId) return;
    if (controlledId === null) return now.close();
    const at = now.items.findIndex((item) => item.id === controlledId);
    if (at < 0) return;
    if (now.activeId === null) now.open(now.items[at]!);
    else now.show(at);
  }, [controlledId, latest]);

  useEffect(() => {
    if (!shown) return;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      const layer = layerRef.current;
      // 포커스가 이 안에 없으면(위에 다른 모달) 그쪽의 키다
      if (!layer?.contains(document.activeElement)) return;
      if (e.key === "Tab") {
        if (!contained) trapTab(e, layer);
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey || isEditable(e.target)) return;
      const now = latest.current;
      const actions: Record<string, () => void> = {
        Escape: now.close,
        ArrowLeft: () => now.show(now.index - 1),
        ArrowRight: () => now.show(now.index + 1),
        Home: () => now.show(0),
        End: () => now.show(now.last),
        "+": () => !now.zoomed && now.toggleZoom(),
        "=": () => !now.zoomed && now.toggleZoom(),
        "-": () => now.zoomed && now.toggleZoom(),
        "0": () => now.zoomed && now.toggleZoom(),
      };
      const action = actions[e.key];
      if (!action) return;
      e.preventDefault();
      // 바깥 모달(예: 갤러리)이 같은 키로 함께 닫히거나 넘어가지 않도록 캡처 단계에서 멈춘다
      e.stopImmediatePropagation();
      action();
    };
    window.addEventListener("keydown", onKey, { capture: true });

    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    if (!contained) {
      // 스크롤바가 사라져도 뒤 페이지가 옆으로 밀리지 않게 (돌아갈 칸의 자리가 어긋난다)
      if (innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
      root.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      if (contained) return;
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
    };
  }, [shown, contained, latest]);

  // 애니메이션 기능이 아직 없거나 끝 알림을 놓쳐도 닫히게
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => latest.current.finish(), (reduce ? 0 : duration * 1000) + 300);
    return () => clearTimeout(timer);
  }, [closing, duration, reduce, latest]);

  // 마지막 장에 닿으면 나머지를 청한다
  const atEnd = shown && index === items.length - 1 && total > items.length;
  useEffect(() => {
    if (atEnd) latest.current.onReachEnd?.();
  }, [atEnd, latest]);

  // 밀려나가는 중인 앞 사진은 예전 props 로 남아 있다 — 지금 사진의 조작만 받는다
  function onDragEnd(id: string, info: PanInfo) {
    const now = latest.current;
    // 아래로 밀면 닫는다
    const down = info.offset.y > Math.abs(info.offset.x);
    if (down && (info.offset.y > threshold || info.velocity.y > 500) && id === now.activeId) {
      now.close();
    }
    const far = Math.abs(info.offset.x) > threshold;
    const fast = Math.abs(info.velocity.x) > 500 && Math.abs(info.offset.x) > 10;
    if (!down && (far || fast) && id === now.activeId)
      now.show(now.index + (info.offset.x < 0 ? 1 : -1));
    // 끌고 놓을 때 따라오는 click 이 닫기로 읽히지 않게
    setTimeout(() => {
      dragged.current = false;
    });
  }

  function readAspect(id: string, e: SyntheticEvent) {
    if (e.target instanceof HTMLImageElement) remember(id, e.target);
  }

  const ease = [0.22, 1, 0.36, 1] as const;
  const transition = { duration: reduce ? 0 : duration, ease };
  const neighbours = [items[index - 1], items[index + 1]].filter((item) => item !== undefined);

  const layer = active && (
    <dialog
      ref={layerRef}
      open
      // 사진을 눌러도 포커스가 이 안에 남아 키보드가 이어지게
      tabIndex={-1}
      aria-modal={!contained}
      aria-label={active.label}
      className={contained ? css.layerContained : css.layerFixed}
      // 브라우저의 사진 끌기가 넘기기를 가로채지 않게
      onDragStartCapture={(e) => e.preventDefault()}
    >
      <m.div
        className={cx(css.backdrop, backdropClassName)}
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={transition}
      />

      <AnimatePresence custom={move}>
        <m.div
          key={active.id}
          className={css.slide}
          custom={move}
          variants={slide(reduce)}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          // 옆으로 밀면 넘기고 아래로 밀면 닫는다 — 확대해 살펴보는 동안에는 쉰다
          drag={!closing && !zoomed}
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          // 더 갈 곳이 없는 쪽은 뻑뻑하게
          dragElastic={{
            left: items[index + 1] ? 0.9 : 0.12,
            right: index > 0 ? 0.9 : 0.12,
            top: 0.1,
            bottom: 0.7,
          }}
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={(_, info) => onDragEnd(active.id, info)}
          // 사진 바깥을 누르면 닫는다 (키보드는 Esc 와 닫기 버튼)
          onClick={(e) => {
            const now = latest.current;
            if (e.target !== e.currentTarget || dragged.current) return;
            if (active.id === now.activeId) now.close();
          }}
        >
          <m.div
            ref={frameRef}
            className={css.frame}
            style={assignInlineVars({ [css.aspectVar]: String(aspectOf(active)) })}
            onPointerUp={onFramePointerUp}
            initial={opened?.id === active.id ? opened.from : false}
            animate={closing ?? openFrame(radius)}
            transition={transition}
            onAnimationComplete={() => {
              if (closing) finish();
            }}
            onLoadCapture={(e) => readAspect(active.id, e)}
          >
            <m.div
              className={css.zoom}
              data-zoomed={zoomed || undefined}
              animate={{ scale: zoom.scale, x: zoom.x, y: zoom.y }}
              transition={transition}
              // 확대한 사진은 끌어서 살펴본다 (가장자리 밖은 보이지 않게)
              drag={zoomed}
              dragConstraints={{
                left: -zoom.bound.x,
                right: zoom.bound.x,
                top: -zoom.bound.y,
                bottom: zoom.bound.y,
              }}
              dragElastic={0.1}
              // 살펴보다 사진 밖에서 손을 떼도 그 click 이 "바깥을 눌러 닫기"로 읽히지 않게
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={() => {
                setTimeout(() => {
                  dragged.current = false;
                });
              }}
            >
              {active.content}
            </m.div>
          </m.div>
        </m.div>
      </AnimatePresence>

      {/* 앞뒤 사진을 미리 받아 둔다 */}
      <div hidden>
        {neighbours.map((item) => (
          <div key={item.id} onLoadCapture={(e) => readAspect(item.id, e)}>
            {item.content}
          </div>
        ))}
      </div>

      <m.div
        className={css.controls}
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={transition}
      >
        <button
          ref={closeRef}
          type="button"
          className={cx(css.control, css.close, controlClassName)}
          aria-label={text.close}
          onClick={close}
        >
          <Icon d="M4 4l8 8M12 4l-8 8" />
        </button>
        <button
          type="button"
          className={cx(css.control, css.zoomButton, controlClassName)}
          aria-label={zoomed ? text.zoomOut : text.zoomIn}
          aria-pressed={zoomed}
          onClick={() => toggleZoom()}
        >
          <Icon
            d={
              zoomed
                ? "M3 7h8M7 7m-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M11 11l3.5 3.5"
                : "M3 7h8M7 3v8M7 7m-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M11 11l3.5 3.5"
            }
          />
        </button>
        {count > 1 && (
          <>
            {/* 끝에서도 포커스를 잃지 않게 disabled 대신 aria-disabled */}
            <button
              type="button"
              className={cx(css.control, css.previous, controlClassName)}
              aria-label={text.previous}
              aria-disabled={index === 0}
              onClick={() => show(index - 1)}
            >
              <Icon d="M10 3L5 8l5 5" />
            </button>
            <button
              type="button"
              className={cx(css.control, css.next, controlClassName)}
              aria-label={text.next}
              aria-disabled={index === items.length - 1}
              onClick={() => show(index + 1)}
            >
              <Icon d="M6 3l5 5-5 5" />
            </button>
            <p className={cx(css.counter, counterClassName)} aria-live="polite">
              {text.position(index + 1, count)}
            </p>
          </>
        )}
      </m.div>
    </dialog>
  );

  return (
    <>
      <ul ref={listRef} className={cx(css.list, className)}>
        {items.map((item) => (
          <li key={item.id}>
            <button
              ref={(el) => {
                if (el) triggers.current.set(item.id, el);
                else triggers.current.delete(item.id);
              }}
              type="button"
              className={cx(css.trigger, triggerClassName)}
              aria-haspopup="dialog"
              aria-expanded={item.id === activeId}
              // 크게 보는 동안 그 칸은 비워 둔다 — 사진이 칸에서 나와 칸으로 돌아간다
              data-active={item.id === activeId || undefined}
              onClick={() => open(item)}
            >
              {item.thumbnail}
            </button>
          </li>
        ))}
      </ul>
      {layer && (contained ? layer : createPortal(layer, document.body))}
    </>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
