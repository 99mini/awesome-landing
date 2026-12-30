import {
  DataTable,
  FilterBar,
  type DataTableColumn,
  type FilterDefinition,
  type FilterValues,
} from "@99mini/admin-ui";
import type { DateRange } from "@99mini/interactions";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Refunded" | "Pending";
  placed: string;
}

const CUSTOMERS = ["Ada", "Grace", "Linus", "Margaret"];
const STATUSES: Order["status"][] = ["Paid", "Pending", "Paid", "Refunded"];

// 예시 데이터 — 규칙으로 만든 값이라 매번 같다
const ORDERS: Order[] = Array.from({ length: 24 }, (_, i) => ({
  id: `ORD-${1001 + i}`,
  customer: CUSTOMERS[i % CUSTOMERS.length] ?? "",
  status: STATUSES[i % STATUSES.length] ?? "Paid",
  placed: `2026-11-${String(i + 1).padStart(2, "0")}`,
}));

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer },
  { id: "status", header: "Status", cell: (o) => o.status },
  { id: "placed", header: "Placed", cell: (o) => o.placed },
];

const FILTERS: FilterDefinition[] = [
  { type: "search", id: "q", label: "Search orders", placeholder: "Order or customer" },
  {
    type: "select",
    id: "status",
    label: "Status",
    multiple: true,
    options: ["Paid", "Pending", "Refunded"].map((s) => ({ value: s, label: s })),
  },
  {
    type: "select",
    id: "customer",
    label: "Customer",
    options: CUSTOMERS.map((c) => ({ value: c, label: c })),
  },
  {
    type: "dateRange",
    id: "placed",
    label: "Placed",
    presets: [
      { id: "first-week", label: "First week", range: { start: "2026-11-01", end: "2026-11-07" } },
    ],
  },
];

// 필터 값으로 행을 거른다 — FilterBar 는 값만 들고, 거르는 것은 앱의 몫
function narrow(rows: Order[], values: FilterValues) {
  const q = typeof values.q === "string" ? values.q.trim().toLowerCase() : "";
  const status = Array.isArray(values.status) ? values.status : [];
  const customer = typeof values.customer === "string" ? values.customer : "";
  const placed = (values.placed ?? {}) as DateRange;
  return rows.filter(
    (o) =>
      (!q || `${o.id} ${o.customer}`.toLowerCase().includes(q)) &&
      (!status.length || status.includes(o.status)) &&
      (!customer || o.customer === customer) &&
      (!placed.start || o.placed >= placed.start) &&
      (!placed.end || o.placed <= placed.end),
  );
}

function OrdersHarness({ onValuesChange }: { onValuesChange?: (values: FilterValues) => void }) {
  const [values, setValues] = useState<FilterValues>({});
  const rows = narrow(ORDERS, values);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <FilterBar
        label="Order filters"
        filters={FILTERS}
        values={values}
        onValuesChange={(next) => {
          setValues(next);
          onValuesChange?.(next);
        }}
      />
      <output>{rows.length} orders</output>
      <DataTable
        label="Orders"
        rows={rows}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        pageSize={30}
      />
    </div>
  );
}

const meta = {
  title: "Admin/FilterBar",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const Default: StoryObj = {
  render: () => <OrdersHarness />,
};

export const SearchNarrowsTheRows: StoryObj = {
  render: () => <OrdersHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search orders" }), "grace");
    await expect(canvas.getByRole("status")).toHaveTextContent("6 orders");
    // 검색은 칩을 만들지 않지만, 모두 지우기는 보인다
    const chips = canvas.getByRole("list", { name: "Active filters" });
    await expect(within(chips).queryAllByRole("button", { name: /^Remove/ })).toHaveLength(0);
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(canvas.getByRole("searchbox", { name: "Search orders" })).toHaveValue("");
    // 누른 버튼이 사라져도 포커스는 바에 남는다
    await expect(canvas.getByRole("searchbox", { name: "Search orders" })).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent("24 orders");
  },
};

export const MultipleSelectMakesAChip: StoryObj = {
  render: () => <OrdersHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Status" }));
    const panel = within(await body.findByRole("dialog", { name: "Status" }));
    await userEvent.click(panel.getByRole("checkbox", { name: "Pending" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("6 orders");
    await userEvent.click(panel.getByRole("checkbox", { name: "Refunded" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("12 orders");
    await userEvent.keyboard("{Escape}");

    // 버튼과 칩이 고른 것을 요약한다
    await expect(canvas.getByRole("button", { name: "Status: 2 selected" })).toBeInTheDocument();
    const chips = within(canvas.getByRole("list", { name: "Active filters" }));
    await expect(chips.getByText("Status: 2 selected")).toBeInTheDocument();

    await userEvent.click(chips.getByRole("button", { name: "Remove Status filter" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("24 orders");
    await expect(canvas.getByRole("searchbox", { name: "Search orders" })).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Status" })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Clear filters" })).toBeNull();
  },
};

export const SingleSelectHasAnAnyOption: StoryObj = {
  render: () => <OrdersHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Customer" }));
    const panel = within(await body.findByRole("dialog", { name: "Customer" }));
    await userEvent.click(panel.getByRole("option", { name: "Linus" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("6 orders");
    await expect(canvas.getByRole("button", { name: "Customer: Linus" })).toBeInTheDocument();

    await userEvent.click(panel.getByRole("option", { name: "Any" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("24 orders");
    await expect(canvas.getByRole("button", { name: "Customer" })).toBeInTheDocument();
  },
};

export const DateRangeFiltersByDay: StoryObj = {
  render: () => <OrdersHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Placed" }));
    const panel = within(await body.findByRole("dialog", { name: "Placed" }));
    await userEvent.click(panel.getByRole("button", { name: "First week" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("7 orders");
    const chips = within(canvas.getByRole("list", { name: "Active filters" }));
    await expect(chips.getByText("Placed: 2026-11-01 – 2026-11-07")).toBeInTheDocument();

    // 끝 날짜만 지우면 열린 구간이 된다
    await userEvent.clear(panel.getByLabelText("To"));
    await expect(canvas.getByRole("status")).toHaveTextContent("24 orders");
    await expect(chips.getByText("Placed: 2026-11-01 – …")).toBeInTheDocument();
  },
};

export const ReportsEveryChange: StoryObj<{ onValuesChange: (values: FilterValues) => void }> = {
  args: { onValuesChange: fn() },
  render: (args) => <OrdersHarness onValuesChange={args.onValuesChange} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search orders" }), "a");
    await expect(args.onValuesChange).toHaveBeenLastCalledWith({ q: "a" });
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(args.onValuesChange).toHaveBeenLastCalledWith({
      q: undefined,
      status: undefined,
      customer: undefined,
      placed: undefined,
    });
  },
};

export const UncontrolledWithDefaults: StoryObj = {
  render: () => (
    <FilterBar
      label="Order filters"
      filters={FILTERS}
      defaultValues={{ status: ["Paid"], placed: { start: "2026-11-10" } }}
    />
  ),
  play: async ({ canvasElement }) => {
    const chips = within(within(canvasElement).getByRole("list", { name: "Active filters" }));
    await expect(chips.getByText("Status: Paid")).toBeInTheDocument();
    await expect(chips.getByText("Placed: 2026-11-10 – …")).toBeInTheDocument();
    await userEvent.click(chips.getByRole("button", { name: "Remove Placed filter" }));
    await expect(chips.queryByText(/^Placed/)).toBeNull();
    // 마지막 칩을 지우면 앞 칩으로
    await expect(chips.getByRole("button", { name: "Remove Status filter" })).toHaveFocus();
  },
};

const money = (v: number) => `$${v}`;

function TotalFilter() {
  const [values, setValues] = useState<FilterValues>({});
  return (
    <>
      <FilterBar
        label="Order filters"
        filters={[{ type: "numberRange", id: "total", label: "Total", min: 0, formatValue: money }]}
        values={values}
        onValuesChange={setValues}
      />
      <output>{JSON.stringify(values.total ?? null)}</output>
    </>
  );
}

export const NumberRangeFromAndTo: StoryObj = {
  render: () => <TotalFilter />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Total" }));
    const group = canvas.getByRole("group", { name: "Total" });
    const min = within(group).getByRole("spinbutton", { name: "Min" });
    const max = within(group).getByRole("spinbutton", { name: "Max" });
    // 한쪽만 — 열린 범위, 0 도 값이다 (요약은 필터 버튼과 칩 둘 다에 나온다)
    await userEvent.type(min, "0");
    await expect(canvas.getByText('{"min":0}')).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Total: ≥ $0" })).toBeInTheDocument();
    await userEvent.clear(min);
    await userEvent.type(min, "50");
    await userEvent.type(max, "200");
    await expect(canvas.getByText('{"min":50,"max":200}')).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Total: $50 – $200" })).toBeInTheDocument();
    await userEvent.clear(min);
    await expect(canvas.getByRole("button", { name: "Total: ≤ $200" })).toBeInTheDocument();
    // 둘 다 비우면 꺼진다
    await userEvent.clear(max);
    await expect(canvas.getByText("null")).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Remove Total filter" })).toBeNull();
  },
};

function PresetTotal() {
  const [values, setValues] = useState<FilterValues>({ total: { min: 50 } });
  return (
    <FilterBar
      label="Order filters"
      filters={[{ type: "numberRange", id: "total", label: "Total", formatValue: money }]}
      values={values}
      onValuesChange={setValues}
    />
  );
}

export const NumberRangeChipClears: StoryObj = {
  render: () => <PresetTotal />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Remove Total filter" }));
    await expect(canvas.getByRole("button", { name: "Total" })).toBeInTheDocument();
  },
};
