import { AnimatePresence, m, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./swipe-cards.css";
import { useReduceMotion } from "../lib/reduced-motion";
import { visuallyHidden } from "../lib/visually-hidden.css";

export type SwipeDirection = "left" | "right";

export interface SwipeCardsLabels {
  /** Read with the top card, which takes focus: how to throw it with the keyboard */
  hint: string;
}

const LABELS: SwipeCardsLabels = { hint: "Left and right arrow keys throw the card" };

export interface SwipeCardsProps<T> {
  /** Cards from the top; the first item is on top */
  cards: readonly T[];
  /** Unique key of a card */
  getKey: (card: T) => string;
  /** Content of a card */
  renderCard: (card: T) => ReactNode;
  /** Called when the top card is thrown */
  onSwipe: (card: T, direction: SwipeDirection) => void;
  /**
   * Direction the card flies off. Dragging knows it already; when removing a card from outside
   * (e.g. with a button), pass the direction here.
   */
  direction?: SwipeDirection;
  /** Dragging farther than this (px), or flicking, throws the card */
  threshold?: number;
  /** Largest tilt while dragging (deg) */
  tilt?: number;
  /** Class of the stack */
  className?: string;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<SwipeCardsLabels>;
  /** Class of each card */
  cardClassName?: string;
}

/**
 * A stack of cards thrown left or right; short drags snap back. The top card takes focus, and ←/→ throw it.
 * Buttons for the same action still help on touch screens (see the demo).
 */
export function SwipeCards<T>({
  cards,
  getKey,
  renderCard,
  onSwipe,
  threshold = 100,
  tilt = 12,
  direction,
  labels,
  className,
  cardClassName,
}: SwipeCardsProps<T>) {
  const text = { ...LABELS, ...labels };
  const hintId = useId();
  const visible = cards.slice(0, 3);
  const [dragged, setDragged] = useState<SwipeDirection>("right");
  // 키보드로 던졌으면 포커스를 다음 맨 위 카드로 옮긴다 (던진 카드는 사라진다)
  const [keyboard, setKeyboard] = useState(false);
  const exitTo = direction ?? dragged;

  return (
    <div className={cx(css.stack, className)}>
      <AnimatePresence initial={false} custom={exitTo}>
        {visible
          .map((card, depth) => (
            <Card
              key={getKey(card)}
              depth={depth}
              threshold={threshold}
              tilt={tilt}
              className={cardClassName}
              hintId={hintId}
              focusOnTop={keyboard}
              onSwipe={(to, byKey) => {
                setDragged(to);
                setKeyboard(byKey);
                onSwipe(card, to);
              }}
            >
              {renderCard(card)}
            </Card>
          ))
          .toReversed()}
      </AnimatePresence>
      <span id={hintId} className={visuallyHidden}>
        {text.hint}
      </span>
    </div>
  );
}

function Card({
  depth,
  threshold,
  tilt,
  className,
  hintId,
  focusOnTop,
  onSwipe,
  children,
}: {
  depth: number;
  threshold: number;
  tilt: number;
  className?: string;
  hintId: string;
  focusOnTop: boolean;
  onSwipe: (direction: SwipeDirection, byKey: boolean) => void;
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-tilt, 0, tilt]);
  const top = depth === 0;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (top && focusOnTop) ref.current?.focus({ preventScroll: true });
  }, [top, focusOnTop]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    // 바깥(갤러리 모달 등)이 같은 화살표로 함께 움직이지 않게
    event.stopPropagation();
    onSwipe(event.key === "ArrowRight" ? "right" : "left", true);
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    const far = Math.abs(info.offset.x) > threshold;
    const fast = Math.abs(info.velocity.x) > 600;
    if (far || fast) onSwipe(info.offset.x > 0 ? "right" : "left", false);
  }

  return (
    <m.div
      ref={ref}
      // 맨 위 카드만 Tab 으로 닿고 ←/→ 를 받는다
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={top ? 0 : -1}
      aria-hidden={top ? undefined : true}
      aria-describedby={top ? hintId : undefined}
      aria-keyshortcuts={top ? "ArrowLeft ArrowRight" : undefined}
      onKeyDown={top ? onKeyDown : undefined}
      className={cx(css.card, className)}
      style={{ x, rotate: reduce ? 0 : rotate, zIndex: 10 - depth }}
      drag={top ? "x" : false}
      dragSnapToOrigin
      onDragEnd={onDragEnd}
      initial={false}
      animate={{ scale: 1 - depth * 0.05, y: depth * 12, opacity: depth > 1 ? 0.6 : 1 }}
      // 날아가는 방향은 AnimatePresence 의 custom 으로 받는다 (드래그든 버튼이든)
      variants={{
        exit: (to: SwipeDirection) => ({
          x: reduce ? 0 : to === "right" ? 400 : -400,
          opacity: 0,
          transition: { duration: reduce ? 0 : 0.3 },
        }),
      }}
      exit="exit"
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
    >
      {children}
    </m.div>
  );
}
