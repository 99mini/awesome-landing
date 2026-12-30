import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import * as css from "./calendar.css";
import { addDays, addMonths, monthGrid, monthOf, today, weekday } from "./dates";

export interface CalendarEvent {
  id: string;
  title: string;
  /** First day, `YYYY-MM-DD` */
  date: string;
  /** Last day for an event over several days, `YYYY-MM-DD` (inclusive) */
  end?: string;
  /** Free-form value set as `data-tone` on the event, for coloring */
  tone?: string;
}

export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  today: string;
  /** Added to a day's accessible name when it has events */
  eventCount: (count: number) => string;
  /** Shown under a day's events when some do not fit */
  moreEvents: (count: number) => string;
}

const LABELS: CalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  today: "Today",
  eventCount: (count) => (count === 1 ? "1 event" : `${count} events`),
  moreEvents: (count) => `${count} more`,
};

const NO_EVENTS: readonly never[] = [];

export interface CalendarProps<Event extends CalendarEvent = CalendarEvent> {
  /** Accessible name of the calendar */
  label: string;
  /** Shown month, `YYYY-MM` (controlled) */
  month?: string;
  /** Month shown first; defaults to the selected date's month, or this month */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** Selected date, `YYYY-MM-DD` (controlled) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  events?: readonly Event[];
  /** Makes events buttons that call this */
  onEventClick?: (event: Event) => void;
  /** Content of an event (its title by default) */
  renderEvent?: (event: Event) => ReactNode;
  /** Events listed per day before "N more" (3) */
  maxEventsPerDay?: number;
  /** First day of the week, 0 = Sunday (0) */
  weekStartsOn?: number;
  /** Locale for month and weekday names (the browser's by default) */
  locale?: string;
  /** Days that cannot be selected */
  isDateDisabled?: (date: string) => boolean;
  labels?: Partial<CalendarLabels>;
  className?: string;
  dayClassName?: string;
  eventClassName?: string;
}

/**
 * A month grid with events and date selection. Arrow keys move by day and week, Page Up / Page Down by
 * month, Home / End to the start and end of the week; Enter or Space selects. Recurrence and time zones
 * stay with you: pass each occurrence as an event, with dates in `YYYY-MM-DD`.
 */
export function Calendar<Event extends CalendarEvent = CalendarEvent>({
  label,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  value: valueProp,
  defaultValue,
  onValueChange,
  events = NO_EVENTS,
  onEventClick,
  renderEvent,
  maxEventsPerDay = 3,
  weekStartsOn = 0,
  locale,
  isDateDisabled,
  labels: labelOverrides,
  className,
  dayClassName,
  eventClassName,
}: CalendarProps<Event>) {
  const labels = { ...LABELS, ...labelOverrides };
  const [now] = useState(today);
  const [value, setValue] = useControllable<string | undefined>(
    valueProp,
    defaultValue,
    onValueChange && ((date) => date && onValueChange(date)),
  );
  const [month, setMonth] = useControllable(
    monthProp,
    defaultMonth ?? monthOf(defaultValue ?? valueProp ?? now),
    onMonthChange,
  );
  // 화살표로 옮겨 다니는 날 — 보이는 달 밖이면 그 달의 같은 날짜로
  const [cursor, setCursor] = useState(value ?? now);
  const active = monthOf(cursor) === month ? cursor : clampToMonth(cursor, month);
  const gridRef = useRef<HTMLTableElement>(null);
  const focusNext = useRef<string | null>(null);

  const days = useMemo(() => monthGrid(month, weekStartsOn), [month, weekStartsOn]);
  const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));

  const names = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    const long = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
    // 2023-01-01 은 일요일
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.UTC(2023, 0, 1 + ((i + weekStartsOn) % 7)));
      return { short: short.format(date), long: long.format(date) };
    });
  }, [locale, weekStartsOn]);

  const monthTitle = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" });

  const byDay = useMemo(() => {
    const map = new Map<string, Event[]>();
    const [first = "", last = ""] = [days[0], days.at(-1)];
    const sorted = events.toSorted(
      (a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title),
    );
    for (const event of sorted) {
      // 여러 날 일정은 덮는 날마다 (보이는 6주 안만)
      const from = event.date > first ? event.date : first;
      const to = (event.end ?? event.date) < last ? (event.end ?? event.date) : last;
      for (let day = from; day <= to; day = addDays(day, 1)) {
        map.set(day, [...(map.get(day) ?? []), event]);
      }
    }
    return map;
  }, [events, days]);

  const goTo = (date: string, focus = true) => {
    setCursor(date);
    if (monthOf(date) !== month) setMonth(monthOf(date));
    if (focus) focusNext.current = date;
  };

  // 달이 바뀌면 새 격자가 그려진 뒤에 포커스한다 (같은 달이면 바로)
  useLayoutEffect(() => {
    const date = focusNext.current;
    if (!date) return;
    focusNext.current = null;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${date}"]`)?.focus();
  });

  const select = (date: string) => {
    if (isDateDisabled?.(date)) return;
    setValue(date);
    goTo(date, false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    const date = target.dataset.date;
    if (!date) return;
    const start = addDays(date, -((weekday(date) - weekStartsOn + 7) % 7));
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
      Home: () => start,
      End: () => addDays(start, 6),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    goTo(move());
  };

  return (
    <div className={cx(css.root, className)}>
      <div className={css.header}>
        <h2 className={css.title} aria-live="polite">
          {monthTitle}
        </h2>
        <div className={css.nav}>
          <button
            type="button"
            aria-label={labels.previousMonth}
            className={css.navButton}
            onClick={() => goTo(addMonths(active, -1), false)}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button type="button" className={css.navButton} onClick={() => goTo(now, false)}>
            {labels.today}
          </button>
          <button
            type="button"
            aria-label={labels.nextMonth}
            className={css.navButton}
            onClick={() => goTo(addMonths(active, 1), false)}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      {/* 화살표 키는 날짜 버튼들이 받는 것을 표가 한곳에서 처리한다 (이벤트 위임) */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <table ref={gridRef} aria-label={label} className={css.grid} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {names.map((name) => (
              <th key={name.long} scope="col" abbr={name.long} className={css.weekday}>
                {name.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((date) => {
                const dayEvents = byDay.get(date) ?? [];
                const shown = dayEvents.slice(0, maxEventsPerDay);
                const hidden = dayEvents.length - shown.length;
                const disabled = isDateDisabled?.(date) ?? false;
                return (
                  <td
                    key={date}
                    data-outside={monthOf(date) !== month || undefined}
                    data-today={date === now || undefined}
                    data-selected={date === value || undefined}
                    className={cx(css.day, dayClassName)}
                  >
                    <button
                      type="button"
                      data-date={date}
                      tabIndex={date === active ? 0 : -1}
                      aria-pressed={date === value}
                      aria-current={date === now ? "date" : undefined}
                      aria-disabled={disabled || undefined}
                      aria-label={[
                        fullDate.format(new Date(`${date}T00:00:00Z`)),
                        dayEvents.length > 0 && labels.eventCount(dayEvents.length),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      className={css.dayButton}
                      onClick={() => select(date)}
                      onFocus={() => setCursor(date)}
                    >
                      {Number(date.slice(8))}
                    </button>
                    {shown.length > 0 && (
                      <ul className={css.events}>
                        {shown.map((event) => (
                          <li
                            key={event.id}
                            data-tone={event.tone}
                            data-starts={event.date === date || undefined}
                            data-ends={(event.end ?? event.date) === date || undefined}
                            className={cx(css.event, eventClassName)}
                          >
                            {onEventClick ? (
                              <button
                                type="button"
                                // 지금 날의 일정만 Tab 순서에 — 날짜 다음에 온다
                                tabIndex={date === active ? 0 : -1}
                                className={css.eventButton}
                                onClick={() => onEventClick(event)}
                              >
                                {renderEvent ? renderEvent(event) : event.title}
                              </button>
                            ) : renderEvent ? (
                              renderEvent(event)
                            ) : (
                              event.title
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {hidden > 0 && <p className={css.more}>{labels.moreEvents(hidden)}</p>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function clampToMonth(date: string, month: string) {
  const day = Number(date.slice(8));
  const [y = 0, m = 1] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month}-${String(Math.min(day, last)).padStart(2, "0")}`;
}
