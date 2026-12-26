import { DataTable, type DataTableColumn, type DataTableSort } from "@99mini/admin";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useEffect, useState } from "react";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Refunded" | "Pending";
  total: number;
  placed: string;
  note: string | null;
}

const CUSTOMERS = ["Ada", "Grace", "Linus", "Margaret", "Ken", "Barbara", "Dennis"];
const STATUSES: Order["status"][] = ["Paid", "Pending", "Paid", "Refunded"];

// 예시 데이터 — 규칙으로 만든 값이라 매번 같다
const ORDERS: Order[] = Array.from({ length: 45 }, (_, i) => ({
  id: `ORD-${1001 + i}`,
  customer: CUSTOMERS[i % CUSTOMERS.length] ?? "",
  status: STATUSES[i % STATUSES.length] ?? "Paid",
  total: ((i * 37) % 50) * 10 + 5,
  placed: `2026-11-${String((i % 28) + 1).padStart(2, "0")}`,
  note: i % 5 === 0 ? null : `Note ${i}`,
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id, sortValue: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer, sortValue: (o) => o.customer },
  { id: "status", header: "Status", cell: (o) => o.status },
  {
    id: "total",
    header: "Total",
    cell: (o) => money.format(o.total),
    sortValue: (o) => o.total,
    align: "end",
  },
  { id: "note", header: "Note", cell: (o) => o.note ?? "", sortValue: (o) => o.note },
];

const meta = {
  title: "Admin/DataTable",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

// 본문 행들의 한 열 (머리글 행은 뺀다)
const columnCells = (root: HTMLElement, index: number): string[] =>
  Array.from(root.querySelectorAll("tbody tr"), (row) => row.children[index]?.textContent ?? "");
const firstCell = (root: HTMLElement) => columnCells(root, 0)[0];

export const Default: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      selectable
      rowLabel={(o) => `order ${o.id}`}
    />
  ),
};

export const SortsByColumnHeader: StoryObj = {
  render: () => <DataTable label="Orders" rows={ORDERS} columns={COLUMNS} getRowId={(o) => o.id} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole("columnheader", { name: "Total" });
    const button = within(header).getByRole("button", { name: "Total" });
    const totals = () => columnCells(canvasElement, 3).map((t) => Number(t.replace(/[$,]/g, "")));

    await userEvent.click(button);
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await expect(totals()).toEqual(totals().toSorted((a, b) => a - b));
    await expect(totals()[0]).toBe(5);

    await userEvent.click(button);
    await expect(header).toHaveAttribute("aria-sort", "descending");
    await expect(totals()[0]).toBe(495);

    // 세 번째는 정렬을 푼다
    await userEvent.click(button);
    await expect(header).not.toHaveAttribute("aria-sort");
    await expect(firstCell(canvasElement)).toBe("ORD-1001");

    // 상태 열은 정렬하지 않는다
    const status = canvas.getByRole("columnheader", { name: "Status" });
    await expect(within(status).queryByRole("button")).toBeNull();
  },
};

export const EmptyValuesSortLast: StoryObj = {
  render: () => (
    <DataTable label="Orders" rows={ORDERS.slice(0, 10)} columns={COLUMNS} getRowId={(o) => o.id} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Note" });
    await userEvent.click(button);
    await expect(columnCells(canvasElement, 4).at(-1)).toBe("");
    await expect(columnCells(canvasElement, 4)[0]).toBe("Note 1");
    await userEvent.click(button);
    // 내림차순에서도 빈 값은 맨 뒤
    await expect(columnCells(canvasElement, 4).at(-1)).toBe("");
    await expect(columnCells(canvasElement, 4)[0]).toBe("Note 9");
  },
};

export const PagesThroughRows: StoryObj = {
  render: () => <DataTable label="Orders" rows={ORDERS} columns={COLUMNS} getRowId={(o) => o.id} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Pagination" });
    const previous = within(nav).getByRole("button", { name: "Previous page" });
    const next = within(nav).getByRole("button", { name: "Next page" });

    await expect(nav).toHaveTextContent("Page 1 of 3");
    await expect(previous).toBeDisabled();
    await expect(canvas.getAllByRole("row")).toHaveLength(21);

    await userEvent.click(next);
    await expect(nav).toHaveTextContent("Page 2 of 3");
    await expect(firstCell(canvasElement)).toBe("ORD-1021");

    await userEvent.click(next);
    await expect(next).toBeDisabled();
    await expect(canvas.getAllByRole("row")).toHaveLength(6);

    // 정렬하면 1쪽으로 돌아간다
    await userEvent.click(canvas.getByRole("button", { name: "Customer" }));
    await expect(nav).toHaveTextContent("Page 1 of 3");
  },
};

export const SelectsRowsAcrossPages: StoryObj = {
  render: () => {
    const onSelectionChange = fn();
    return (
      <DataTable
        label="Orders"
        rows={ORDERS}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        selectable
        rowLabel={(o) => `order ${o.id}`}
        onSelectionChange={onSelectionChange}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole("checkbox", { name: "Select all rows on this page" });

    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(canvas.getByText("20 selected")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1002" }));
    await expect(all).not.toBeChecked();
    await expect(all).toHaveProperty("indeterminate", true);
    await expect(canvas.getByText("19 selected")).toBeInTheDocument();

    // 다른 쪽으로 가도 고른 것은 남는다
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(all).not.toBeChecked();
    await expect(all).toHaveProperty("indeterminate", false);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1021" }));
    await expect(canvas.getByText("20 selected")).toBeInTheDocument();
  },
};

export const LoadingEmptyAndError: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 32 }}>
      <DataTable
        label="Loading orders"
        rows={[]}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        loading
      />
      <DataTable
        label="Empty orders"
        rows={[]}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        empty="No orders match these filters"
      />
      <DataTable
        label="Failed orders"
        rows={ORDERS}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        error="Orders could not be loaded"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const loading = canvas.getByRole("table", { name: "Loading orders" });
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(loading).toHaveTextContent("Loading…");
    await expect(canvas.getByRole("table", { name: "Empty orders" })).toHaveTextContent(
      "No orders match these filters",
    );
    await expect(canvas.getByRole("alert")).toHaveTextContent("Orders could not be loaded");
    // 오류일 때는 쪽 넘기기를 감춘다
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

function ServerHarness({
  onFetch,
}: {
  onFetch: (page: number, sort: DataTableSort | null) => void;
}) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<DataTableSort | null>(null);
  // 쪽이나 정렬이 바뀌면 한 번 받아 온다 (정렬은 1쪽으로 돌아가는 것과 함께 온다)
  useEffect(() => onFetch(page, sort), [onFetch, page, sort]);
  // 서버가 돌려준 지금 쪽이라고 친다
  const rows = ORDERS.slice((page - 1) * 10, page * 10);
  return (
    <DataTable
      label="Orders"
      rows={rows}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      pageSize={10}
      rowCount={ORDERS.length}
      page={page}
      onPageChange={setPage}
      sort={sort}
      onSortChange={setSort}
    />
  );
}

const onFetch = fn();

export const HandsSortingAndPagingToTheServer: StoryObj = {
  render: () => <ServerHarness onFetch={onFetch} />,
  play: async ({ canvasElement }) => {
    onFetch.mockClear();
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Pagination" });
    await expect(nav).toHaveTextContent("Page 1 of 5");

    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(onFetch).toHaveBeenLastCalledWith(2, null);
    await expect(firstCell(canvasElement)).toBe("ORD-1011");

    // 정렬은 서버에 맡긴다 — 받은 순서를 그대로 보인다
    await userEvent.click(canvas.getByRole("button", { name: "Total" }));
    await waitFor(() =>
      expect(onFetch).toHaveBeenLastCalledWith(1, { column: "total", direction: "asc" }),
    );
    // 쪽과 정렬이 함께 바뀌어도 한 번만 받는다 (2쪽, 정렬 — 처음 받은 것은 play 전에 지웠다)
    await expect(onFetch).toHaveBeenCalledTimes(2);
    await expect(firstCell(canvasElement)).toBe("ORD-1001");
  },
};
