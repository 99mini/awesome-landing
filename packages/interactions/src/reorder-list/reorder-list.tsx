import { Reorder, useDragControls } from "motion/react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./reorder-list.css";
import { useReduceMotion } from "../lib/reduced-motion";

/** Sentences read by screen readers */
export interface ReorderListLabels {
  /** Name of the handle */
  handle: (label: string) => string;
  /** Announced after a move (position starts at 1) */
  moved: (label: string, position: number, total: number) => string;
}

const LABELS: ReorderListLabels = {
  handle: (label) => `Reorder ${label}. Use arrow up and down.`,
  moved: (label, position, total) => `${label}, position ${position} of ${total}`,
};

export interface ReorderListProps<T extends string> {
  /** Items in their current order */
  items: readonly T[];
  /** Called with the items in their new order after a drag or an arrow key */
  onReorder: (items: T[]) => void;
  /** Item content */
  renderItem: (item: T) => ReactNode;
  /** Name of an item read by screen readers */
  itemLabel?: (item: T) => string;
  /** Class of the list */
  className?: string;
  /** Class of each item */
  itemClassName?: string;
  /** Class of each drag handle */
  handleClassName?: string;
  /** Sentences read by screen readers. Pass them to translate */
  labels?: Partial<ReorderListLabels>;
}

const defaultLabel = (item: string) => item;

/**
 * A list reordered by dragging its handles (Motion Reorder).
 * Keyboard users can't drag, so a focused handle also moves with ↑/↓, and the new position is announced.
 */
export function ReorderList<T extends string>({
  items,
  onReorder,
  renderItem,
  itemLabel = defaultLabel,
  className,
  itemClassName,
  handleClassName,
  labels,
}: ReorderListProps<T>) {
  const text = { ...LABELS, ...labels };
  const [announcement, setAnnouncement] = useState("");

  function move(item: T, step: -1 | 1) {
    const from = items.indexOf(item);
    const to = from + step;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(from, 1);
    next.splice(to, 0, item);
    onReorder(next);
    setAnnouncement(text.moved(itemLabel(item), to + 1, items.length));
  }

  return (
    <>
      <Reorder.Group
        axis="y"
        values={[...items]}
        onReorder={onReorder}
        className={cx(css.list, className)}
      >
        {items.map((item) => (
          <Item
            key={item}
            item={item}
            handleLabel={text.handle(itemLabel(item))}
            onMove={(step) => move(item, step)}
            className={itemClassName}
            handleClassName={handleClassName}
          >
            {renderItem(item)}
          </Item>
        ))}
      </Reorder.Group>
      <p className={visuallyHidden} aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

function Item<T extends string>({
  item,
  handleLabel,
  onMove,
  className,
  handleClassName,
  children,
}: {
  item: T;
  handleLabel: string;
  onMove: (step: -1 | 1) => void;
  className?: string;
  handleClassName?: string;
  children: ReactNode;
}) {
  const controls = useDragControls();
  const reduce = useReduceMotion();

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      onMove(e.key === "ArrowUp" ? -1 : 1);
    }
  }

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      // Motion 은 드래그 요소에 tabindex=0 을 붙인다 — 키보드 이동은 손잡이가 맡으므로 항목은 Tab 정지점에서 뺀다
      tabIndex={-1}
      className={cx(css.item, className)}
      layout="position"
      whileDrag={reduce ? undefined : { scale: 1.02 }}
    >
      <button
        type="button"
        className={cx(css.handle, handleClassName)}
        aria-label={handleLabel}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden fill="currentColor">
          <circle cx="5.5" cy="4" r="1.25" />
          <circle cx="10.5" cy="4" r="1.25" />
          <circle cx="5.5" cy="8" r="1.25" />
          <circle cx="10.5" cy="8" r="1.25" />
          <circle cx="5.5" cy="12" r="1.25" />
          <circle cx="10.5" cy="12" r="1.25" />
        </svg>
      </button>
      {children}
    </Reorder.Item>
  );
}
