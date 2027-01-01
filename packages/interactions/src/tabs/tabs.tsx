import { m } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./tabs.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface TabsItem {
  /** Unique among the tabs; also what `value` holds */
  id: string;
  /** Content of the tab */
  label: ReactNode;
  /** Panel shown while the tab is selected */
  content: ReactNode;
  /** Shown but cannot be selected */
  disabled?: boolean;
}

/** @deprecated Use `TabsItem`, named after `Tabs` like the other item types. Removed in 1.0 */
export type TabItem = TabsItem;

export interface TabsProps {
  /** Tabs in order */
  items: readonly TabsItem[];
  /** Accessible name of the tab list */
  label: string;
  /** Selected tab id (controlled) */
  value?: string;
  /** Initially selected tab id (uncontrolled). Defaults to the first enabled tab */
  defaultValue?: string;
  /** Called with the id of the tab selected */
  onValueChange?: (id: string) => void;
  /** Arrow keys follow the orientation: ←/→ for horizontal, ↑/↓ for vertical */
  orientation?: "horizontal" | "vertical";
  /** Time for the indicator to slide (s) */
  duration?: number;
  /** Class of the root element */
  className?: string;
  /** Class of the tab list */
  listClassName?: string;
  /** Style the selected tab with `[aria-selected="true"]` */
  tabClassName?: string;
  /** The sliding marker under the selected tab */
  indicatorClassName?: string;
  /** Class of the panel */
  panelClassName?: string;
}

/**
 * Tabs whose indicator slides to the selected tab (shared layout).
 * Keyboard follows the WAI-ARIA tabs pattern: arrows move and select, Home/End jump to the ends.
 */
export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  duration = 0.35,
  className,
  listClassName,
  tabClassName,
  indicatorClassName,
  panelClassName,
}: TabsProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const enabled = items.filter((item) => !item.disabled);
  const [inner, setInner] = useState(defaultValue ?? enabled[0]?.id);
  const selected = value ?? inner;
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const active = items.find((item) => item.id === selected);

  function select(next: string, focus = false) {
    if (value === undefined) setInner(next);
    if (next !== selected) onValueChange?.(next);
    if (focus) tabs.current.get(next)?.focus();
  }

  function onKeyDown(e: KeyboardEvent) {
    const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
    const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const at = enabled.findIndex((item) => item.id === selected);
    const target = {
      [back]: enabled[(at - 1 + enabled.length) % enabled.length],
      [forward]: enabled[(at + 1) % enabled.length],
      Home: enabled[0],
      End: enabled.at(-1),
    }[e.key];
    if (!target) return;
    e.preventDefault();
    // 바깥(갤러리 모달 등)이 같은 화살표로 함께 움직이지 않게
    e.stopPropagation();
    select(target.id, true);
  }

  return (
    <div className={cx(css.root, className)} data-orientation={orientation}>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation={orientation}
        className={cx(css.list, listClassName)}
      >
        {items.map((item) => {
          const isSelected = item.id === selected;
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) tabs.current.set(item.id, el);
                else tabs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${item.id}`}
              aria-selected={isSelected}
              aria-controls={`${id}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className={cx(css.tab, tabClassName)}
              onClick={() => select(item.id)}
              onKeyDown={onKeyDown}
            >
              <span className={css.tabLabel}>{item.label}</span>
              {isSelected && (
                <m.span
                  aria-hidden
                  layoutId={`${id}-indicator`}
                  className={cx(css.indicator, indicatorClassName)}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", visualDuration: duration, bounce: 0.15 }
                  }
                />
              )}
            </button>
          );
        })}
      </div>
      {active && (
        <m.div
          key={active.id}
          role="tabpanel"
          id={`${id}-panel-${active.id}`}
          aria-labelledby={`${id}-tab-${active.id}`}
          tabIndex={0}
          className={cx(css.panel, panelClassName)}
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : duration * 0.6 }}
        >
          {active.content}
        </m.div>
      )}
    </div>
  );
}
