import { createElement, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import type { StatusTone } from "../status/status-badge";
import * as css from "./activity-feed.css";

export interface ActivityFeedItem {
  /** Unique key of the item */
  id: string;
  /** When it happened, an ISO date-time such as `2026-12-28T14:05:00Z` */
  time: string;
  /** Who did it, shown in bold before the action */
  actor?: ReactNode;
  /** What happened, e.g. "refunded ORD-2041" */
  action: ReactNode;
  /** Colors the dot with the status colors (`--status-*`) */
  tone?: StatusTone;
  /** A second line, such as a note or the amount */
  details?: ReactNode;
}

/** @deprecated Use `ActivityFeedItem`, named after `ActivityFeed` like the other item types. Removed in 1.0 */
export type ActivityItem = ActivityFeedItem;

export interface ActivityFeedLabels {
  /** Heading of today's items */
  today: string;
  /** Heading of yesterday's items */
  yesterday: string;
  /** The button at the end when `hasMore` is set */
  showMore: string;
  /** The same button while `loading` */
  loading: string;
  /** Shown when there are no items and no `empty` is given */
  empty: string;
}

const LABELS: ActivityFeedLabels = {
  today: "Today",
  yesterday: "Yesterday",
  showMore: "Show more",
  loading: "Loading…",
  empty: "No activity yet.",
};

export interface ActivityFeedProps {
  /** Newest first */
  items: readonly ActivityFeedItem[];
  /** "Today" is measured from this moment (default: now); pass one for stable output */
  now?: Date | string;
  /** Formats dates and times (default: the browser's) */
  locale?: string;
  /** Groups days in this time zone, e.g. "UTC" (default: the browser's) */
  timeZone?: string;
  /** Level of the day headings (default 3) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Shows a "Show more" button at the end */
  hasMore?: boolean;
  /** Called by the "Show more" button */
  onLoadMore?: () => void;
  /** Turns the button into a busy "Loading…" */
  loading?: boolean;
  /** Shown when there are no items, such as an `EmptyState`; defaults to `labels.empty` */
  empty?: ReactNode;
  /** Text the feed writes itself. Pass them to translate */
  labels?: Partial<ActivityFeedLabels>;
  /** Class of the root element */
  className?: string;
}

const valid = (date: Date) => !Number.isNaN(date.getTime());

/** `YYYY-MM-DD` of a moment in a time zone ("" when the time cannot be read) */
const dayKey = (date: Date, timeZone?: string) =>
  !valid(date)
    ? ""
    : new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);

/**
 * What happened and when, newest first, grouped under day headings (Today, Yesterday, then dates).
 * Each entry has a `<time datetime>` so the moment is machine-readable.
 */
export function ActivityFeed({
  items,
  now,
  locale,
  timeZone,
  headingLevel = 3,
  hasMore = false,
  onLoadMore,
  loading = false,
  empty,
  labels: labelOverrides,
  className,
}: ActivityFeedProps) {
  const labels = { ...LABELS, ...labelOverrides };
  // 기준 시각을 주지 않으면 처음 그린 순간 — 다시 그려도 묶음이 바뀌지 않게 한 번만 잰다
  const [mountedAt] = useState(() => new Date());
  const base = now === undefined ? mountedAt : new Date(now);
  const today = dayKey(base, timeZone);
  const yesterday = dayKey(new Date(base.getTime() - 86_400_000), timeZone);
  const dateFormat = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "short",
    month: "long",
    day: "numeric",
  });
  const timeFormat = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  });

  // 들어온 순서(새 것 먼저)를 지키며 날짜로 묶는다
  const groups: { key: string; items: ActivityFeedItem[] }[] = [];
  for (const item of items) {
    const key = dayKey(new Date(item.time), timeZone);
    const last = groups.at(-1);
    if (last?.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  }

  // 읽을 수 없는 시각은 묶음 제목 없이 끝에 — Intl 이 Invalid Date 에서 던지지 않게 거른다
  const title = (key: string, sample: string) =>
    key === ""
      ? ""
      : key === today
        ? labels.today
        : key === yesterday
          ? labels.yesterday
          : dateFormat.format(new Date(sample));

  return (
    <div className={cx(css.root, className)}>
      {groups.length === 0 && !loading && (empty ?? <p className={css.empty}>{labels.empty}</p>)}
      {groups.map((group) => (
        <div key={group.key} className={css.group}>
          {group.key !== "" &&
            createElement(
              `h${headingLevel}`,
              { className: css.heading },
              title(group.key, group.items[0]?.time ?? ""),
            )}
          <ol className={css.list}>
            {group.items.map((item) => (
              <li key={item.id} data-tone={item.tone} className={css.item}>
                <span className={css.dot} aria-hidden="true" />
                <span className={css.text}>
                  {item.actor && <span className={css.actor}>{item.actor} </span>}
                  {item.action}
                </span>
                <time dateTime={item.time} className={css.time}>
                  {valid(new Date(item.time)) ? timeFormat.format(new Date(item.time)) : item.time}
                </time>
                {item.details && <p className={css.details}>{item.details}</p>}
              </li>
            ))}
          </ol>
        </div>
      ))}
      {(hasMore || loading) && (
        <button
          type="button"
          className={css.more}
          aria-busy={loading || undefined}
          aria-disabled={loading || undefined}
          onClick={() => {
            if (!loading) onLoadMore?.();
          }}
        >
          {loading ? labels.loading : labels.showMore}
        </button>
      )}
    </div>
  );
}
