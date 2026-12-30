import { Calendar, PageHeader, Panel, type CalendarEvent } from "@99mini/admin-ui";
import { useState } from "react";
import * as css from "../app.css";
import { EVENTS, MONTH, day } from "../data";

const long = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const covers = (event: CalendarEvent, date: string) =>
  event.date <= date && date <= (event.end ?? event.date);

export function CalendarView() {
  const [date, setDate] = useState(day(17));
  const today = EVENTS.filter((event) => covers(event, date));

  return (
    <>
      <PageHeader
        title="Calendar"
        titleClassName={css.title}
        description="Payouts, stock counts and closures for the store team in December."
      />
      <div className={css.split}>
        <Calendar
          label="Team calendar"
          locale="en-US"
          defaultMonth={MONTH}
          value={date}
          onValueChange={setDate}
          events={EVENTS}
          eventClassName={css.event}
          onEventClick={(event) => setDate(event.date)}
        />
        <Panel
          className={css.surface}
          title={long.format(new Date(`${date}T00:00:00Z`))}
          description={today.length ? `${today.length} on this day` : "Nothing planned"}
        >
          {today.length > 0 && (
            <ul className={css.list}>
              {today.map((event) => (
                <li key={event.id} className={css.eventItem}>
                  <strong>{event.title}</strong>
                  {event.end && (
                    <span className={css.muted}>
                      {long.format(new Date(`${event.date}T00:00:00Z`))} to{" "}
                      {long.format(new Date(`${event.end}T00:00:00Z`))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
