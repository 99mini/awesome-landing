import {
  AreaChart,
  BarChart,
  ChartFrame,
  DonutChart,
  LineChart,
  type ChartSeries,
} from "@99mini/admin-ui/charts";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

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
        items={STATUS}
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

function Resizable() {
  const [width, setWidth] = useState(600);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <button type="button" onClick={() => setWidth(280)}>
        Narrow
      </button>
      <div style={{ width }} data-testid="box">
        <ChartFrame title="Orders and refunds">
          <LineChart
            label="Orders and refunds per day"
            rows={DAYS}
            x={(d) => d.day}
            xLabel="Day"
            series={SERIES}
          />
        </ChartFrame>
      </div>
    </div>
  );
}

export const ShrinksWithItsContainer: StoryObj = {
  render: () => <Resizable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const svgWidth = () => canvasElement.querySelector("svg")?.getBoundingClientRect().width ?? 0;
    await waitFor(() => expect(svgWidth()).toBeGreaterThan(500));
    // 그려진 svg 가 열을 붙잡아 두지 않는다 — 좁아진 틀에 맞춰 다시 잰다
    await userEvent.click(canvas.getByRole("button", { name: "Narrow" }));
    await waitFor(() => expect(svgWidth()).toBeLessThanOrEqual(280));
    const box = canvas.getByTestId("box");
    await expect(box.scrollWidth).toBeLessThanOrEqual(280);
  },
};

export const PaletteComesFromAnAncestor: StoryObj = {
  render: () => (
    // 바깥 요소에서 계열 색을 바꾸면 차트가 따른다
    <div style={{ "--chart-1": "rgb(1, 2, 3)" } as CSSProperties}>
      <BarChart
        label="Revenue by region"
        rows={REGIONS}
        x={(r) => r.region}
        series={[{ id: "paid", label: "Paid", value: (r) => r.paid }]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector<SVGGElement>("svg g[fill]");
    await expect(group && getComputedStyle(group).fill).toBe("rgb(1, 2, 3)");
  },
};

// 끝 값이 같은 두 계열 — 선 끝 이름이 겹치지 않게 벌어져야 한다
const CLOSE = [
  { day: "Mon", web: 12, store: 4 },
  { day: "Tue", web: 14, store: 9 },
  { day: "Wed", web: 11, store: 11 },
];

export const DirectLabelsAtTheLineEnds: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <LineChart
        label="Orders by channel"
        rows={CLOSE}
        x={(d) => d.day}
        xLabel="Day"
        series={[
          { id: "web", label: "Web", value: (d) => d.web },
          { id: "store", label: "Store", value: (d) => d.store },
        ]}
        directLabels
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // 범례는 그대로 있다
    await expect(within(canvasElement).getByRole("list")).toHaveTextContent("WebStore");
    const labels = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll<SVGTextElement>("text[data-direct-label]")];
      if (found.length !== 2) throw new Error("labels not drawn yet");
      return found;
    });
    await expect(labels.map((t) => t.textContent).toSorted()).toEqual(["Store", "Web"]);
    // 끝 값이 같아도 14px 이상 벌어진다
    const [a, b] = labels.map((t) => Number(t.getAttribute("y")));
    await expect(Math.abs((a ?? 0) - (b ?? 0))).toBeGreaterThanOrEqual(14);
    // 선 끝(마지막 점)보다 오른쪽, svg 안
    const svg = canvasElement.querySelector("svg") as SVGSVGElement;
    const rightEdges = labels.map((label) => label.getBBox().x + label.getBBox().width);
    await expect(Math.max(...rightEdges)).toBeLessThanOrEqual(svg.width.baseVal.value);
  },
};

export const LocaleSetsTheDefaultFormat: StoryObj = {
  render: () => (
    <>
      <DonutChart
        label="Orders by region, English"
        locale="en"
        items={[
          { id: "north", label: "North", value: 12500 },
          { id: "south", label: "South", value: 2500 },
        ]}
      />
      <DonutChart
        label="Orders by region, German"
        locale="de"
        items={[
          { id: "north", label: "North", value: 12500 },
          { id: "south", label: "South", value: 2500 },
        ]}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const row = (name: string) =>
      within(within(canvasElement).getByRole("table", { name })).getByRole("row", {
        name: /North/,
      });
    // 자리 구분과 백분율 — 영어 12,500 · 83.3%, 독일어 12.500 · 83,3 %
    await expect(row("Orders by region, English")).toHaveTextContent(/12,500.*83\.3%/);
    await expect(row("Orders by region, German")).toHaveTextContent(/12\.500.*83,3\s%/);
  },
};

export const DeprecatedDonutDataStillWorks: StoryObj = {
  // 옛 이름(data) — 1.0 전까지 그대로 동작해야 한다
  render: () => (
    <DonutChart
      label="Orders by region"
      data={[
        { id: "north", label: "North", value: 3 },
        { id: "south", label: "South", value: 1 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Orders by region" });
    await expect(within(table).getByRole("row", { name: /North/ })).toHaveTextContent(/75/);
  },
};
