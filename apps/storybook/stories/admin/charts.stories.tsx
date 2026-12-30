import {
  AreaChart,
  BarChart,
  ChartFrame,
  DonutChart,
  LineChart,
  type ChartSeries,
} from "@99mini/admin-ui/charts";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

interface Day {
  day: string;
  orders: number;
  refunds: number | null;
}

// 예시 데이터 — 규칙으로 만든 값이라 매번 같다
const DAYS: Day[] = Array.from({ length: 14 }, (_, i) => ({
  day: `Nov ${i + 1}`,
  orders: 20 + ((i * 7) % 11) * 3,
  refunds: i === 6 ? null : (i * 3) % 5,
}));

const SERIES: ChartSeries<Day>[] = [
  { id: "orders", label: "Orders", value: (d) => d.orders },
  { id: "refunds", label: "Refunds", value: (d) => d.refunds },
];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const REGIONS = [
  { region: "North", paid: 4200, pending: 900 },
  { region: "South", paid: 3100, pending: 1400 },
  { region: "East", paid: 2600, pending: 500 },
  { region: "West", paid: 3900, pending: 1100 },
];

const STATUS = [
  { id: "paid", label: "Paid", value: 120 },
  { id: "pending", label: "Pending", value: 45 },
  { id: "refunded", label: "Refunded", value: 15 },
];

const meta = {
  title: "Admin/Charts",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

const tooltip = (el: HTMLElement) => el.querySelector<HTMLElement>("[aria-live]");

export const LineWithTwoSeries: StoryObj = {
  render: () => (
    <ChartFrame title="Orders and refunds" description="Per day, first two weeks of November">
      <LineChart
        label="Orders and refunds per day"
        rows={DAYS}
        x={(d) => d.day}
        xLabel="Day"
        series={SERIES}
      />
    </ChartFrame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("figure", { name: /Orders and refunds/ })).toBeInTheDocument();
    // 두 계열이면 범례가 있다 — 색만으로 구분하지 않는다
    await expect(canvas.getByRole("list")).toHaveTextContent("OrdersRefunds");
    // 빈 값은 선을 끊는다 (M 이 두 번)
    const refundLine = canvasElement.querySelectorAll('path[stroke-width="2"]')[1];
    await expect(refundLine?.getAttribute("d")?.match(/M/g)).toHaveLength(2);
  },
};

export const KeyboardReadsEachPoint: StoryObj = {
  render: () => (
    <LineChart
      label="Orders and refunds per day"
      rows={DAYS}
      x={(d) => d.day}
      xLabel="Day"
      series={SERIES}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plot = canvas.getByRole("group", { name: "Orders and refunds per day" });
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tooltip(plot)).toHaveTextContent("Nov 1Orders20Refunds0");
    await userEvent.keyboard("{End}");
    await expect(tooltip(plot)).toHaveTextContent(/^Nov 14/);
    await userEvent.keyboard(`{Home}${"{ArrowRight}".repeat(6)}`);
    // 빈 값은 빈칸이 아니라 표시로
    await expect(tooltip(plot)).toHaveTextContent("Nov 7Orders47Refunds–");
    await userEvent.keyboard("{Escape}");
    await expect(tooltip(plot)).toHaveTextContent("");
  },
};

export const EveryNumberIsInATable: StoryObj = {
  render: () => (
    <BarChart
      label="Revenue by region"
      rows={REGIONS}
      x={(r) => r.region}
      series={[
        { id: "paid", label: "Paid", value: (r) => r.paid },
        { id: "pending", label: "Pending", value: (r) => r.pending },
      ]}
      formatValue={(v) => money.format(v)}
    />
  ),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Revenue by region" });
    const rows = within(table).getAllByRole("row");
    await expect(rows).toHaveLength(5);
    await expect(rows[1]).toHaveTextContent("North$4,200$900");
    // 묶음 막대: 4 지역 × 2 계열, 색은 팔레트 순서대로
    const groups = canvasElement.querySelectorAll("svg g[fill]");
    await expect(groups[0]).toHaveAttribute("fill", "var(--chart-1)");
    await expect(groups[1]).toHaveAttribute("fill", "var(--chart-2)");
    await expect(groups[0]?.querySelectorAll("path")).toHaveLength(4);
  },
};

export const AreaWithOneSeries: StoryObj = {
  render: () => (
    <ChartFrame title="Orders">
      <AreaChart label="Orders per day" rows={DAYS} x={(d) => d.day} series={SERIES.slice(0, 1)} />
    </ChartFrame>
  ),
  play: async ({ canvasElement }) => {
    // 한 계열은 제목이 이름을 대신해 범례가 없다
    await expect(within(canvasElement).queryByRole("list")).toBeNull();
  },
};

export const DonutShowsShares: StoryObj = {
  render: () => (
    <ChartFrame title="Orders by status">
      <DonutChart
        label="Orders by status"
        data={STATUS}
        center={
          <span>
            <strong>180</strong>
            <br />
            orders
          </span>
        }
      />
    </ChartFrame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const ring = canvas.getByRole("group", { name: "Orders by status" });
    ring.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(tooltip(ring)).toHaveTextContent("Pending4525%");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    // 끝에서 처음으로 돈다
    await expect(tooltip(ring)).toHaveTextContent("Refunded158.3%");
    await expect(within(canvas.getByRole("table")).getAllByRole("row")).toHaveLength(4);
  },
};

export const FrameStatesKeepTheHeight: StoryObj = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: 24,
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      }}
    >
      <ChartFrame title="Loading" state="loading" height={160}>
        <span />
      </ChartFrame>
      <ChartFrame title="Empty" state="empty" height={160}>
        <span />
      </ChartFrame>
      <ChartFrame title="Error" state="error" height={160}>
        <span />
      </ChartFrame>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("The data could not be loaded");
    await expect(
      canvas.getByText("No data for this period").getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(160);
    await expect(canvas.getByRole("figure", { name: "Loading" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  },
};
