import {
  createElement,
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
  /** Time of day, `HH:MM`; shown before the title and used to order a day's events (untimed first) */
  time?: string;
}

export type CalendarView = "month" | "week" | "agenda";

export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  previousWeek: string;
  nextWeek: string;
  /** Name of the view switch */
  view: string;
  month: string;
  week: string;
  agenda: string;
  /** Shown in the agenda view when the month has no events */
  empty: string;
  /** @deprecated Use `empty`, the name the other components use. Removed in 1.0 */
  noEvents?: string;
  today: string;
  /** Added to a day's accessible name when it has events */
  eventCount: (count: number) => string;
  /** Shown under a day's events when some do not fit */
  moreEvents: (count: number) => string;
}

const LABELS: CalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  view: "View",
  month: "Month",
  week: "Week",
  agenda: "Agenda",
  empty: "No events this month.",
  today: "Today",
  eventCount: (count) => (count === 1 ? "1 event" : `${count} events`),
  moreEvents: (count) => `${count} more`,
};

const NO_EVENTS: readonly never[] = [];
const MONTH_ONLY: readonly CalendarView[] = ["month"];

export interface CalendarProps<Event extends CalendarEvent = CalendarEvent> {
  /** Accessible name of the calendar */
  label: string;
  /** Shown month, `YYYY-MM` (controlled) */
  month?: string;
  /** Month shown first; defaults to the selected date's month, or this month */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** `month` (default) or `week`: the selected date's week in one row, every event shown (controlled) */
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Views offered in a switch above the grid; the switch shows when there are two or more (default `["month"]`) */
  views?: readonly CalendarView[];
  /** Selected date, `YYYY-MM-DD` (controlled) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  events?: readonly Event[];
  /** Makes events buttons that call this, like `onRowOpen` on DataTable */
  onEventOpen?: (event: Event) => void;
  /** @deprecated Use `onEventOpen`. Removed in 1.0 */
  onEventClick?: (event: Event) => void;
  /** Content of an event (its title by default) */
  renderEvent?: (event: Event) => ReactNode;
  /** Events listed per day before "N more" in the month view (3) */
  maxEventsPerDay?: number;
  /** First day of the week, 0 = Sunday (0) */
  weekStartsOn?: number;
  /**
   * Today, `YYYY-MM-DD` (default: the browser's date). Marks the day, the Today button goes there,
   * and it picks the first month shown. Pass it for sample data, server rendering or another time zone.
   */
  today?: string;
  /** Locale for month and weekday names (the browser's by default) */
  locale?: string;
  /** Level of the month heading (default 2); the agenda's date headings are one level below */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Days that cannot be selected */
  isDateDisabled?: (date: string) => boolean;
  labels?: Partial<CalendarLabels>;
  className?: string;
  dayClassName?: string;
  eventClassName?: string;
}

/**
 * A month (or week) grid with events and date selection. Arrow keys move by day and week, Page Up / Page Down by
 * month, Home / End to the start and end of the week; Enter or Space selects. Recurrence and time zones
 * stay with you: pass each occurrence as an event, with dates in `YYYY-MM-DD`.
 */
export function Calendar<Event extends CalendarEvent = CalendarEvent>({
  label,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  view: viewProp,
  defaultView = "month",
  onViewChange,
  views = MONTH_ONLY,
  value: valueProp,
  defaultValue,
  onValueChange,
  events = NO_EVENTS,
  onEventOpen: onEventOpenProp,
  onEventClick,
  renderEvent,
  maxEventsPerDay = 3,
  weekStartsOn = 0,
  today: todayProp,
  locale,
  headingLevel = 2,
  isDateDisabled,
  labels: labelOverrides,
  className,
  dayClassName,
  eventClassName,
}: CalendarProps<Event>) {
  // 옛 이름(labels.noEvents·onEventClick)도 1.0 전까지 받는다
  const labels = {
    ...LABELS,
    ...labelOverrides,
    empty: labelOverrides?.empty ?? labelOverrides?.noEvents ?? LABELS.empty,
  };
  const onEventOpen = onEventOpenProp ?? onEventClick;
  // 정하지 않으면 처음 그릴 때의 브라우저 날짜 — 렌더마다 바뀌지 않게 한 번만 읽는다
  const [browserToday] = useState(today);
  const now = todayProp ?? browserToday;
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
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange);
  const isWeek = view === "week";
  const isAgenda = view === "agenda";
  // 화살표로 옮겨 다니는 날 — 달 보기에서 보이는 달 밖이면 그 달의 같은 날짜로
  const [cursor, setCursor] = useState(value ?? now);
  const active = isWeek || monthOf(cursor) === month ? cursor : clampToMonth(cursor, month);
  const gridRef = useRef<HTMLTableElement>(null);
  const focusNext = useRef<string | null>(null);

  const startOfWeek = (date: string) => addDays(date, -((weekday(date) - weekStartsOn + 7) % 7));
  // 주 보기는 지금 날이 든 한 주, 달 보기는 6주
  const anchor = isWeek ? startOfWeek(active) : month;
  const days = useMemo(
    () =>
      isWeek
        ? Array.from({ length: 7 }, (_, i) => addDays(anchor, i))
        : monthGrid(anchor, weekStartsOn),
    [isWeek, anchor, weekStartsOn],
  );
  const weeks = isWeek ? [days] : Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));
  // 목록 보기는 보이는 달의 날만
  const monthDays = isAgenda ? days.filter((date) => monthOf(date) === month) : [];

  const names = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    const long = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
    // 2023-01-01 은 일요일
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.UTC(2023, 0, 1 + ((i + weekStartsOn) % 7)));
      return { short: short.format(date), long: long.format(date) };
    });
  }, [locale, weekStartsOn]);

  const heading = isWeek
    ? new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).formatRange(utc(days[0] ?? active), utc(days.at(-1) ?? active))
    : new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(utc(`${month}-01`));
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" });

  const byDay = useMemo(() => {
    const map = new Map<string, Event[]>();
    const [first = "", last = ""] = [days[0], days.at(-1)];
    // 날짜 → 시각(없으면 하루 종일이라 먼저) → 제목
    const sorted = events.toSorted(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time ?? "").localeCompare(b.time ?? "") ||
        a.title.localeCompare(b.title),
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
    const start = startOfWeek(date);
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
        {createElement(
          `h${headingLevel}`,
          { className: css.title, "aria-live": "polite" },
          heading,
        )}
        {views.length > 1 && (
          <fieldset aria-label={labels.view} className={css.viewSwitch}>
            {views.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                className={css.navButton}
                onClick={() => setView(option)}
              >
                {labels[option]}
              </button>
            ))}
          </fieldset>
        )}
        <div className={css.nav}>
          <button
            type="button"
            aria-label={isWeek ? labels.previousWeek : labels.previousMonth}
            className={css.navButton}
            onClick={() => goTo(isWeek ? addDays(active, -7) : addMonths(active, -1), false)}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button type="button" className={css.navButton} onClick={() => goTo(now, false)}>
            {labels.today}
          </button>
          <button
            type="button"
            aria-label={isWeek ? labels.nextWeek : labels.nextMonth}
            className={css.navButton}
            onClick={() => goTo(isWeek ? addDays(active, 7) : addMonths(active, 1), false)}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      {isAgenda ? (
        <Agenda
          label={label}
          days={monthDays.filter((date) => byDay.has(date))}
          byDay={byDay}
          now={now}
          dayTitle={(date) => fullDate.format(utc(date))}
          labels={labels}
          headingLevel={(headingLevel + 1) as 3 | 4 | 5 | 6}
          onEventOpen={onEventOpen}
          renderEvent={renderEvent}
          eventClassName={eventClassName}
        />
      ) : (
        <>
          {/* 화살표 키는 날짜 버튼들이 받는 것을 표가 한곳에서 처리한다 (이벤트 위임) */}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
          <table
            ref={gridRef}
            aria-label={label}
            data-view={view}
            className={css.grid}
            onKeyDown={onKeyDown}
          >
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
                    // 주 보기는 자르지 않는다
                    const shown = isWeek ? dayEvents : dayEvents.slice(0, maxEventsPerDay);
                    const hidden = dayEvents.length - shown.length;
                    const disabled = isDateDisabled?.(date) ?? false;
                    return (
                      <td
                        key={date}
                        data-outside={(!isWeek && monthOf(date) !== month) || undefined}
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
                                {onEventOpen ? (
                                  <button
                                    type="button"
                                    // 지금 날의 일정만 Tab 순서에 — 날짜 다음에 온다
                                    tabIndex={date === active ? 0 : -1}
                                    className={css.eventButton}
                                    onClick={() => onEventOpen(event)}
                                  >
                                    {renderEvent ? renderEvent(event) : <EventText event={event} />}
                                  </button>
                                ) : renderEvent ? (
                                  renderEvent(event)
                                ) : (
                                  <EventText event={event} />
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
        </>
      )}
    </div>
  );
}

interface AgendaProps<Event extends CalendarEvent> {
  label: string;
  days: readonly string[];
  byDay: ReadonlyMap<string, readonly Event[]>;
  now: string;
  dayTitle: (date: string) => string;
  labels: CalendarLabels;
  headingLevel: 3 | 4 | 5 | 6;
  onEventOpen?: (event: Event) => void;
  renderEvent?: (event: Event) => ReactNode;
  eventClassName?: string;
}

/** 목록 보기 — 일정이 있는 날만, 날짜 제목 아래 그날의 일정 */
function Agenda<Event extends CalendarEvent>({
  label,
  days,
  byDay,
  now,
  dayTitle,
  labels,
  headingLevel,
  onEventOpen,
  renderEvent,
  eventClassName,
}: AgendaProps<Event>) {
  if (days.length === 0) return <p className={css.agendaEmpty}>{labels.empty}</p>;
  return (
    <ol aria-label={label} className={css.agenda}>
      {days.map((date) => (
        <li key={date} className={css.agendaDay} data-today={date === now || undefined}>
          {createElement(
            `h${headingLevel}`,
            { className: css.agendaDate },
            <time dateTime={date}>{dayTitle(date)}</time>,
            date === now && <span className={css.agendaToday}>{labels.today}</span>,
          )}
          <ul className={css.agendaEvents}>
            {(byDay.get(date) ?? []).map((event) => (
              <li
                key={event.id}
                data-tone={event.tone}
                className={cx(css.event, css.agendaEvent, eventClassName)}
              >
                {onEventOpen ? (
                  <button
                    type="button"
                    className={css.eventButton}
                    onClick={() => onEventOpen(event)}
                  >
                    {renderEvent ? renderEvent(event) : <EventText event={event} />}
                  </button>
                ) : renderEvent ? (
                  renderEvent(event)
                ) : (
                  <EventText event={event} />
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

function EventText({ event }: { event: CalendarEvent }) {
  return (
    <>
      {event.time && <time className={css.eventTime}>{event.time}</time>}
      {event.title}
    </>
  );
}

function clampToMonth(date: string, month: string) {
  const day = Number(date.slice(8));
  const [y = 0, m = 1] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month}-${String(Math.min(day, last)).padStart(2, "0")}`;
}
