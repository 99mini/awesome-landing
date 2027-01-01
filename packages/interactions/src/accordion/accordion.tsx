import { AnimatePresence, LayoutGroup, m } from "motion/react";
import { createElement, useId, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./accordion.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface AccordionItem {
  /** Unique within the accordion; also what `value` lists */
  id: string;
  /** Text of the heading button */
  title: ReactNode;
  /** Body shown while the item is open */
  content: ReactNode;
}

export interface AccordionProps {
  /** Items in order */
  items: readonly AccordionItem[];
  /** Allow several panels open at once */
  multiple?: boolean;
  /** Ids of the open items (controlled) */
  value?: readonly string[];
  /** Open items when `value` is not given (uncontrolled, default none) */
  defaultValue?: readonly string[];
  /** Called with every open item id when an item opens or closes */
  onValueChange?: (value: string[]) => void;
  /** Open and close duration (s) */
  duration?: number;
  /** Level of each item's heading, to fit the page's outline (3) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Class of the root element */
  className?: string;
  /** Class of each item (heading and panel) */
  itemClassName?: string;
  /** Class of each heading button */
  triggerClassName?: string;
  /** Class of each open panel */
  panelClassName?: string;
}

const NONE: readonly string[] = [];

/**
 * Accordion that opens with layout animation instead of animating height.
 * The box resizes at once, the items below slide via layout (transform), and the content fades.
 */
export function Accordion({
  items,
  multiple = false,
  value,
  defaultValue = NONE,
  onValueChange,
  duration = 0.3,
  headingLevel = 3,
  className,
  itemClassName,
  triggerClassName,
  panelClassName,
}: AccordionProps) {
  const id = useId();
  const reduce = useReduceMotion();
  const [inner, setInner] = useState<readonly string[]>(defaultValue);
  const open = value ?? inner;
  const transition = { duration: reduce ? 0 : duration, ease: [0.22, 1, 0.36, 1] as const };

  function toggle(itemId: string) {
    const next = open.includes(itemId)
      ? open.filter((x) => x !== itemId)
      : multiple
        ? [...open, itemId]
        : [itemId];
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  }

  return (
    <LayoutGroup id={id}>
      <div className={cx(css.root, className)}>
        {items.map((item) => {
          const expanded = open.includes(item.id);
          const panelId = `${id}-${item.id}-panel`;
          const triggerId = `${id}-${item.id}-trigger`;
          return (
            <m.div
              key={item.id}
              layout={reduce ? false : "position"}
              transition={transition}
              className={cx(css.item, itemClassName)}
            >
              {createElement(
                `h${headingLevel}`,
                { className: css.heading },
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  className={cx(css.trigger, triggerClassName)}
                  onClick={() => toggle(item.id)}
                >
                  <span>{item.title}</span>
                  <m.svg
                    viewBox="0 0 16 16"
                    width="16"
                    height="16"
                    aria-hidden
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    animate={{ rotate: expanded ? 45 : 0 }}
                    transition={transition}
                  >
                    <path d="M8 3v10M3 8h10" />
                  </m.svg>
                </button>,
              )}
              {/* popLayout: 닫히는 패널이 페이드하는 동안 자리를 차지하지 않는다 — 열리는 패널과
                  잠깐 둘 다 자리를 잡아 아래 항목이 밀렸다가 튀어 오르던 문제 */}
              <AnimatePresence initial={false} mode="popLayout">
                {expanded && (
                  <m.section
                    id={panelId}
                    aria-labelledby={triggerId}
                    className={cx(css.panel, panelClassName)}
                    initial={{ opacity: 0, y: reduce ? 0 : -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    // 닫힘은 아래 항목이 미끄러져 올라오는 것으로 보여준다 — 내용이 남아 페이드하면 올라오는 제목과 겹친다
                    exit={{ opacity: 0, transition: { duration: 0 } }}
                    transition={transition}
                  >
                    {item.content}
                  </m.section>
                )}
              </AnimatePresence>
            </m.div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
