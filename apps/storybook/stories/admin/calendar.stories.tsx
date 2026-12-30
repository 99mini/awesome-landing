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
  onEventClick: (event: CalendarEvent) => void;
}

const meta = {
  title: "Admin/Calendar",
  parameters: { layout: "padded" },
  args: { onValueChange: fn(), onEventClick: fn() },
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
    onEventClick={args.onEventClick}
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
      onEventClick={args.onEventClick}
    />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    day(canvas, /^Wednesday, November 4, 2026/).focus();
    // 날짜 다음 Tab 은 그날의 일정
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Release 0.9" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onEventClick).toHaveBeenCalledWith(EVENTS[0]);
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
