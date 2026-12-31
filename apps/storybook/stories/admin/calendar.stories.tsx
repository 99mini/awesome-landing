import { Calendar, type CalendarEvent } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

// 예시 일정 — 날짜가 고정이라 매번 같다
const EVENTS: CalendarEvent[] = [
  { id: "release", title: "Release 0.9", date: "2026-11-04", tone: "launch" },
  { id: "offsite", title: "Team offsite", date: "2026-11-11", end: "2026-11-13" },
  { id: "review", title: "Design review", date: "2026-11-18" },
  { id: "a", title: "Standup", date: "2026-11-24" },
  { id: "b", title: "Billing sync", date: "2026-11-24" },
  { id: "c", title: "Customer call", date: "2026-11-24" },
  { id: "d", title: "Hiring panel", date: "2026-11-24" },
  { id: "e", title: "Quarter plan", date: "2026-11-24" },
  { id: "freeze", title: "Code freeze", date: "2026-11-30", end: "2026-12-02" },
];

interface Args {
  onValueChange: (date: string) => void;
  onEventOpen: (event: CalendarEvent) => void;
}

const meta = {
  title: "Admin/Calendar",
  parameters: { layout: "padded" },
  args: { onValueChange: fn(), onEventOpen: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const render: Story["render"] = (args) => (
  <Calendar
    label="Team calendar"
    locale="en-US"
    defaultMonth="2026-11"
    defaultValue="2026-11-18"
    events={EVENTS}
    onValueChange={args.onValueChange}
    onEventOpen={args.onEventOpen}
  />
);

const day = (canvas: ReturnType<typeof within>, name: RegExp | string) =>
  canvas.getByRole("button", { name });

export const Default: Story = { render };

export const SelectsADate: Story = {
  render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(day(canvas, /^Wednesday, November 18, 2026/)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(day(canvas, "Thursday, November 5, 2026"));
    await expect(args.onValueChange).toHaveBeenCalledWith("2026-11-05");
    await expect(day(canvas, "Thursday, November 5, 2026")).toHaveAttribute("aria-pressed", "true");
    await expect(day(canvas, /^Wednesday, November 18, 2026/)).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  },
};

export const ArrowKeysMoveAcrossDaysAndMonths: Story = {
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Tab 으로는 고른 날 하나에만 들어온다
    const selected = day(canvas, /^Wednesday, November 18, 2026/);
    await expect(selected).toHaveAttribute("tabindex", "0");
    selected.focus();

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(day(canvas, /^Wednesday, December 2, 2026/)).toHaveFocus();
    await expect(canvas.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();

    await userEvent.keyboard("{PageUp}");
    await expect(day(canvas, /^Monday, November 2, 2026/)).toHaveFocus();
    await expect(canvas.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();

    await userEvent.keyboard("{End}");
    await expect(day(canvas, /^Saturday, November 7, 2026/)).toHaveFocus();
    await userEvent.keyboard("{Home}{ArrowLeft}");
    await expect(day(canvas, /^Saturday, October 31, 2026/)).toHaveFocus();

    // Enter 로 고른다
    await userEvent.keyboard("{Enter}");
    await expect(day(canvas, /^Saturday, October 31, 2026/)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
};

export const ShowsEventsAndHowManyMore: Story = {
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const busy = day(canvas, "Tuesday, November 24, 2026, 5 events");
    const cell = within(busy.closest("td") as HTMLElement);
    await expect(cell.getAllByRole("listitem")).toHaveLength(3);
    await expect(cell.getByText("2 more")).toBeInTheDocument();

    // 여러 날 일정은 덮는 날마다, 시작과 끝을 표시한다
    const covered = ["Wednesday, November 11", "Thursday, November 12", "Friday, November 13"].map(
      (name) => day(canvas, `${name}, 2026, 1 event`),
    );
    await expect(covered).toHaveLength(3);
    const offsite = canvas.getAllByText("Team offsite").map((el) => el.closest("li"));
    await expect(offsite[0]).toHaveAttribute("data-starts");
    await expect(offsite[2]).toHaveAttribute("data-ends");
    await expect(offsite[1]).not.toHaveAttribute("data-starts");
  },
};

export const EventsAreReachableFromTheirDay: Story = {
  render: (args) => (
    <Calendar
      label="Team calendar"
      locale="en-US"
      defaultMonth="2026-11"
      defaultValue="2026-11-04"
      events={EVENTS}
      onEventOpen={args.onEventOpen}
    />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    day(canvas, /^Wednesday, November 4, 2026/).focus();
    // 날짜 다음 Tab 은 그날의 일정
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Release 0.9" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onEventOpen).toHaveBeenCalledWith(EVENTS[0]);
    // 다른 날의 일정은 Tab 순서에 없다
    await expect(canvas.getByRole("button", { name: "Design review" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
  },
};

export const DisabledDatesCannotBeSelected: Story = {
  render: (args) => (
    <Calendar
      label="Booking"
      locale="en-US"
      defaultMonth="2026-11"
      weekStartsOn={1}
      isDateDisabled={(date) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())}
      onValueChange={args.onValueChange}
    />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // 월요일부터 시작
    await expect(canvas.getAllByRole("columnheader")[0]).toHaveTextContent("Mon");
    const saturday = day(canvas, "Saturday, November 7, 2026");
    await expect(saturday).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(saturday);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(day(canvas, "Friday, November 6, 2026"));
    await expect(args.onValueChange).toHaveBeenCalledWith("2026-11-06");
  },
};

// 주 보기 — 11월 24일(화)에 일정 다섯, 그중 셋은 시각이 있다
const TIMED: CalendarEvent[] = [
  ...EVENTS.filter((e) => e.date !== "2026-11-24"),
  { id: "a", title: "Standup", date: "2026-11-24", time: "09:30" },
  { id: "b", title: "Billing sync", date: "2026-11-24", time: "14:00" },
  { id: "c", title: "Customer call", date: "2026-11-24", time: "11:15" },
  { id: "d", title: "Hiring panel", date: "2026-11-24" },
  { id: "e", title: "Quarter plan", date: "2026-11-24" },
];

export const WeekViewShowsEveryEvent: Story = {
  render: () => (
    <Calendar
      label="Team calendar"
      locale="en-US"
      defaultValue="2026-11-24"
      views={["month", "week"]}
      events={TIMED}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const views = within(canvas.getByRole("group", { name: "View" }));
    await expect(views.getByRole("button", { name: "Month" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // 달 보기에서는 셋까지, 나머지는 "2 more"
    await expect(canvas.getByText("2 more")).toBeVisible();

    await userEvent.click(views.getByRole("button", { name: "Week" }));
    await expect(views.getByRole("button", { name: "Week" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // 고른 날이 든 한 주, 범위 제목
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("Nov 22 – 28, 2026");
    await expect(canvasElement.querySelectorAll("[data-date]")).toHaveLength(7);
    // 자르지 않는다 — 하루 종일 일정 먼저, 그다음 시각 순
    await expect(canvas.queryByText(/more$/)).toBeNull();
    const cell = canvasElement.querySelector('[data-date="2026-11-24"]')?.closest("td");
    const titles = [...(cell?.querySelectorAll("li") ?? [])].map((li) => li.textContent);
    await expect(titles).toEqual([
      "Hiring panel",
      "Quarter plan",
      "09:30Standup",
      "11:15Customer call",
      "14:00Billing sync",
    ]);
  },
};

export const WeekViewMovesByWeek: Story = {
  render: () => (
    <Calendar
      label="Team calendar"
      locale="en-US"
      defaultValue="2026-11-24"
      defaultView="week"
      views={["month", "week"]}
      events={TIMED}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", { level: 2 });
    // ↓ 는 다음 주의 같은 요일로 — 주가 바뀌어도 포커스가 따라간다
    day(canvas, /^Tuesday, November 24, 2026/).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(title).toHaveTextContent("Nov 29 – Dec 5, 2026");
    await expect(day(canvas, /^Tuesday, December 1, 2026/)).toHaveFocus();
    // 버튼은 한 주씩
    await userEvent.click(canvas.getByRole("button", { name: "Previous week" }));
    await expect(title).toHaveTextContent("Nov 22 – 28, 2026");
    // 주 보기에서는 이웃 달 표시를 하지 않는다
    await userEvent.click(canvas.getByRole("button", { name: "Next week" }));
    await expect(canvasElement.querySelectorAll("[data-outside]")).toHaveLength(0);
  },
};

export const AgendaListsDaysWithEvents: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Calendar
        label="Team calendar"
        locale="en-US"
        defaultMonth="2026-11"
        defaultValue="2026-11-18"
        today="2026-11-18"
        views={["month", "agenda"]}
        defaultView="agenda"
        events={EVENTS}
        onEventOpen={args.onEventOpen}
      />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Team calendar" });
    // 일정이 있는 날만, 날짜 순 — 여러 날 일정은 덮는 날마다 (11월 안만)
    const dates = within(list)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.querySelector("time")?.getAttribute("datetime"));
    await expect(dates).toEqual([
      "2026-11-04",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
      "2026-11-18",
      "2026-11-24",
      "2026-11-30",
    ]);
    // 날짜 제목은 읽을 수 있는 날짜(오늘이면 "Today" 표시), 한 날의 일정은 자르지 않는다
    await expect(
      within(list).getByRole("heading", { name: "Wednesday, November 18, 2026 Today" }),
    ).toBeVisible();
    await expect(
      within(list).getByRole("heading", { name: "Tuesday, November 24, 2026" }),
    ).toBeVisible();
    await expect(within(list).getByText("Quarter plan")).toBeVisible();
    await userEvent.click(within(list).getByRole("button", { name: "Design review" }));
    await expect(args.onEventOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "review" }));

    // 다음 달로 — 12월 1~2일의 Code freeze 만
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("December 2026");
    await expect(
      within(canvas.getByRole("list", { name: "Team calendar" })).getAllByRole("heading", {
        level: 3,
      }),
    ).toHaveLength(2);
    // 일정 없는 달
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByText("No events this month.")).toBeVisible();
  },
};

export const TodayCanBeSet: Story = {
  render: () => (
    <Calendar label="Team calendar" locale="en-US" today="2026-11-18" events={EVENTS} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 처음 보이는 달과 오늘 표시가 정한 날짜를 따른다 (브라우저 시계가 아니라)
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("November 2026");
    await expect(day(canvas, /^Wednesday, November 18, 2026/)).toHaveAttribute(
      "aria-current",
      "date",
    );
    // 다른 달로 갔다가 Today 로 돌아온다
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("December 2026");
    await userEvent.click(canvas.getByRole("button", { name: "Today" }));
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("November 2026");
  },
};

export const DeprecatedNamesStillWork: Story = {
  render: (args) => (
    // 옛 이름(onEventClick·labels.noEvents) — 1.0 전까지 그대로 동작해야 한다
    <Calendar
      label="Team calendar"
      locale="en-US"
      defaultMonth="2026-11"
      views={["month", "agenda"]}
      defaultView="agenda"
      events={EVENTS.slice(0, 1)}
      onEventClick={args.onEventOpen}
      labels={{ noEvents: "Nothing planned." }}
    />
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Release 0\.9/ }));
    await expect(args.onEventOpen).toHaveBeenCalledWith(EVENTS[0]);
    await userEvent.click(canvas.getByRole("button", { name: /next month/i }));
    await expect(canvas.getByText("Nothing planned.")).toBeInTheDocument();
  },
};

export const HeadingLevelFollowsThePage: Story = {
  render: () => (
    <Calendar
      label="Team calendar"
      locale="en-US"
      defaultMonth="2026-11"
      views={["month", "agenda"]}
      defaultView="agenda"
      events={EVENTS.slice(0, 2)}
      headingLevel={3}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 달 제목은 3단계, 목록의 날짜 제목은 한 단계 아래
    await expect(canvas.getByRole("heading", { level: 3 })).toHaveTextContent("November 2026");
    await expect(canvas.getAllByRole("heading", { level: 4 }).length).toBeGreaterThan(0);
    await expect(canvas.queryByRole("heading", { level: 2 })).toBeNull();
  },
};

export const NarrowMonthShowsDots: Story = {
  render: (args) => (
    <div style={{ width: 360 }}>
      <Calendar
        label="Team calendar"
        locale="en-US"
        defaultMonth="2026-11"
        events={EVENTS}
        onEventOpen={args.onEventOpen}
      />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // 좁은 달력에서는 잘린 글 대신 점 — 누름 영역은 24px, 이름은 그대로
    const release = canvas.getByRole("button", { name: /Release 0\.9/ });
    const chip = release.closest("li")!;
    await expect(Math.round(chip.getBoundingClientRect().width)).toBe(24);
    await expect(getComputedStyle(chip).fontSize).toBe("0px");
    await userEvent.click(release);
    await expect(args.onEventOpen).toHaveBeenCalledWith(EVENTS[0]);
  },
};

export const WideMonthKeepsTitles: Story = {
  render: () => (
    <div style={{ width: 900 }}>
      <Calendar label="Team calendar" locale="en-US" defaultMonth="2026-11" events={EVENTS} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // 넓으면 지금처럼 제목이 보인다
    const chip = within(canvasElement).getByText("Release 0.9").closest("li")!;
    await expect(getComputedStyle(chip).fontSize).not.toBe("0px");
  },
};
