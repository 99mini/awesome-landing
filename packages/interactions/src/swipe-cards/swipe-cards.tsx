import { AnimatePresence, m, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./swipe-cards.css";
import { useReduceMotion } from "../lib/reduced-motion";

export type SwipeDirection = "left" | "right";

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
  /** Class of each card */
  cardClassName?: string;
}

/**
 * A stack of cards thrown left or right; short drags snap back.
 * Offer the same action with buttons for people who can't drag (see the demo).
 */
export function SwipeCards<T>({
  cards,
  getKey,
  renderCard,
  onSwipe,
  threshold = 100,
  tilt = 12,
  direction,
  className,
  cardClassName,
}: SwipeCardsProps<T>) {
  const visible = cards.slice(0, 3);
  const [dragged, setDragged] = useState<SwipeDirection>("right");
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
              onSwipe={(to) => {
                setDragged(to);
                onSwipe(card, to);
              }}
            >
              {renderCard(card)}
            </Card>
          ))
          .toReversed()}
      </AnimatePresence>
    </div>
  );
}

function Card({
  depth,
  threshold,
  tilt,
  className,
  onSwipe,
  children,
}: {
  depth: number;
  threshold: number;
  tilt: number;
  className?: string;
  onSwipe: (direction: SwipeDirection) => void;
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-tilt, 0, tilt]);
  const top = depth === 0;

  function onDragEnd(_: unknown, info: PanInfo) {
    const far = Math.abs(info.offset.x) > threshold;
    const fast = Math.abs(info.velocity.x) > 600;
    if (far || fast) onSwipe(info.offset.x > 0 ? "right" : "left");
  }

  return (
    <m.div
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
