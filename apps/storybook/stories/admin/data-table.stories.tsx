import {
  DataTable,
  DataTableColumnPicker,
  type DataTableColumn,
  type DataTableSort,
} from "@99mini/admin-ui";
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

function PickerHarness() {
  const [hidden, setHidden] = useState<string[]>([]);
  const columns = COLUMNS.map((c) => (c.id === "id" ? { ...c, hideable: false } : c));
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      <DataTableColumnPicker
        columns={columns}
        hiddenColumns={hidden}
        onHiddenColumnsChange={setHidden}
      />
      <DataTable
        label="Orders"
        rows={ORDERS.slice(0, 5)}
        columns={columns}
        getRowId={(o) => o.id}
        hiddenColumns={hidden}
      />
    </div>
  );
}

export const ColumnPickerHidesColumns: StoryObj = {
  render: () => <PickerHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    const panel = await body.findByRole("dialog", { name: "Show columns" });
    const picker = within(panel);
    // 숨길 수 없는 열은 목록에 없다
    await expect(picker.queryByRole("checkbox", { name: "Order" })).toBeNull();

    await userEvent.click(picker.getByRole("checkbox", { name: "Note" }));
    await expect(canvas.queryByRole("columnheader", { name: "Note" })).toBeNull();
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(4);

    await userEvent.click(picker.getByRole("checkbox", { name: "Note" }));
    await expect(canvas.getByRole("columnheader", { name: "Note" })).toBeInTheDocument();
  },
};

const ACTIONS: DataTableColumn<Order> = {
  id: "actions",
  header: "Actions",
  cell: (o) => (
    <button type="button" aria-label={`Open ${o.id}`}>
      Open
    </button>
  ),
  pin: "end",
};

export const PinnedColumnsStayInView: StoryObj = {
  render: () => (
    // 고정 열이 폭의 절반을 넘지 않을 만큼 — 넘으면 고정이 풀린다 (NarrowBoxUnpins)
    <div style={{ width: 560 }}>
      <DataTable
        label="Orders"
        rows={ORDERS.slice(0, 5)}
        columns={[{ ...COLUMNS[0]!, pin: "start" }, ...COLUMNS.slice(1), ACTIONS]}
        getRowId={(o) => o.id}
        selectable
        rowLabel={(o) => `order ${o.id}`}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const order = canvas.getByRole("columnheader", { name: "Order" });
    const actions = canvas.getByRole("columnheader", { name: "Actions" });
    const scroller = order.closest("table")!.parentElement!;
    const box = () => scroller.getBoundingClientRect();
    const checkbox = canvas.getByRole("checkbox", { name: "Select all rows on this page" });
    const checkWidth = checkbox.closest("th")!.offsetWidth;

    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    // 처음: 뒤에 고정한 열은 오른쪽 끝에 붙어 있다
    await expect(Math.round(actions.getBoundingClientRect().right)).toBe(Math.round(box().right));

    scroller.scrollLeft = scroller.scrollWidth;
    await waitFor(() => expect(scroller.scrollLeft).toBeGreaterThan(0));
    // 끝까지 넘겨도 체크박스 열과 주문 열은 왼쪽에 남는다 (주문 열은 체크박스 열 너비만큼 뒤에)
    await expect(Math.round(checkbox.closest("th")!.getBoundingClientRect().left)).toBe(
      Math.round(box().left),
    );
    await expect(Math.round(order.getBoundingClientRect().left)).toBe(
      Math.round(box().left + checkWidth),
    );
    await expect(order).toHaveAttribute("data-pin-edge");
  },
};

const refund = fn();

export const BulkActionsWorkOnTheSelection: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS.slice(0, 5)}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      selectable
      rowLabel={(o) => `order ${o.id}`}
      bulkActions={(selection, clear) => (
        <button
          type="button"
          onClick={() => {
            refund(selection);
            clear();
          }}
        >
          Refund
        </button>
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    refund.mockClear();
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("group", { name: "Actions for selected rows" })).toBeNull();

    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1001" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1003" }));
    const group = canvas.getByRole("group", { name: "Actions for selected rows" });
    await expect(canvas.getByText("2 selected")).toBeInTheDocument();

    await userEvent.click(within(group).getByRole("button", { name: "Refund" }));
    await expect(refund).toHaveBeenCalledWith(["ORD-1001", "ORD-1003"]);
    // 동작이 끝나면 선택을 비운다
    await expect(canvas.queryByRole("group", { name: "Actions for selected rows" })).toBeNull();
    await expect(canvas.getByRole("checkbox", { name: "Select order ORD-1001" })).not.toBeChecked();

    // 지우기 버튼
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1002" }));
    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }));
    await expect(canvas.queryByText("1 selected")).toBeNull();
  },
};

export const HeaderStaysWhileRowsScroll: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      pageSize={50}
      scrollerClassName="orders-scroller"
    />
  ),
  decorators: [
    (Story) => (
      <>
        <style>{".orders-scroller { max-height: 240px; }"}</style>
        <Story />
      </>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole("columnheader", { name: "Order" });
    const scroller = header.closest("table")!.parentElement!;
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    // 줄이 올라가도 머리글은 스크롤 상자 위에 붙어 있다
    await expect(Math.round(header.getBoundingClientRect().top)).toBe(
      Math.round(scroller.getBoundingClientRect().top),
    );
  },
};

export const NoGapWithoutSelection: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS.slice(0, 3)}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      selectable
      rowLabel={(o) => `order ${o.id}`}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Orders" });
    const root = table.parentElement!.parentElement!;
    // 고른 것이 없으면 표가 맨 위에서 시작한다
    await expect(Math.round(table.getBoundingClientRect().top)).toBe(
      Math.round(root.getBoundingClientRect().top),
    );
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select order ORD-1001" }));
    await expect(table.getBoundingClientRect().top).toBeGreaterThan(
      root.getBoundingClientRect().top,
    );
  },
};

export const NarrowTableScrollsWithTheKeyboard: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ width: 280 }}>
        <DataTable
          label="Orders"
          rows={ORDERS.slice(0, 3)}
          columns={COLUMNS}
          getRowId={(o) => o.id}
        />
      </div>
      <DataTable
        label="Customers"
        rows={ORDERS.slice(0, 3)}
        columns={COLUMNS.slice(1, 2)}
        getRowId={(o) => o.id}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 넘치는 표는 Tab 으로 들어올 수 있는 영역이 된다 (안에 버튼이 하나도 없어도)
    const region = canvas.getByRole("region", { name: "Orders" });
    await userEvent.tab();
    await expect(region).toHaveFocus();
    // 넘치지 않는 표는 Tab 순서에 끼지 않는다
    await expect(canvas.queryByRole("region", { name: "Customers" })).toBeNull();
  },
};

export const RowsPerPageAndRange: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 50]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = () => within(canvas.getByRole("table")).getAllByRole("row").length - 1;
    await expect(canvas.getByText("Showing 1 to 10 of 45")).toBeVisible();
    await expect(rows()).toBe(10);

    // 다음 쪽에서 크기를 바꾸면 첫 쪽으로
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Showing 11 to 20 of 45")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Rows per page" }), "20");
    await expect(canvas.getByText("Showing 1 to 20 of 45")).toBeVisible();
    await expect(canvas.getByText("Page 1 of 3")).toBeVisible();
    await expect(rows()).toBe(20);

    // 마지막 쪽은 남은 만큼
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Showing 41 to 45 of 45")).toBeVisible();

    // 한 쪽에 다 들어가면 쪽 버튼은 숨고 고르기는 남는다
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Rows per page" }), "50");
    await expect(canvas.queryByRole("navigation", { name: "Pagination" })).toBeNull();
    await expect(canvas.getByRole("combobox", { name: "Rows per page" })).toHaveValue("50");
    await expect(rows()).toBe(45);
  },
};

export const CurrentPageSizeIsAlwaysAnOption: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      pageSizeOptions={[10, 50]}
    />
  ),
  play: async ({ canvasElement }) => {
    // 기본 20 이 목록에 없어도 고르기는 실제 크기를 보인다
    const select = within(canvasElement).getByRole("combobox", { name: "Rows per page" });
    await expect(select).toHaveValue("20");
    await expect(
      within(select)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["10", "20", "50"]);
  },
};

// 합계 열 — 금액 합과 행 수 (모든 행에서)
const SUMMARY: Record<string, DataTableColumn<Order>["summary"]> = {
  total: (rows) => money.format(rows.reduce((sum, o) => sum + o.total, 0)),
  customer: (rows) => `${new Set(rows.map((o) => o.customer)).size} customers`,
};
const WITH_SUMMARY: DataTableColumn<Order>[] = COLUMNS.map((c) =>
  Object.assign({}, c, { summary: SUMMARY[c.id] }),
);

export const SummaryRowCoversEveryRow: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <DataTable
        label="Orders"
        rows={ORDERS}
        columns={WITH_SUMMARY}
        getRowId={(o) => o.id}
        selectable
        scrollerClassName="summary-scroller"
      />
      <style>{".summary-scroller { max-height: 260px; }"}</style>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Orders" });
    const foot = table.querySelector("tfoot tr") as HTMLElement;
    const sum = money.format(ORDERS.reduce((s, o) => s + o.total, 0));
    // 첫 칸(체크박스 열)은 비고, 첫 열은 행 이름, 값은 지금 쪽이 아니라 모든 행에서
    await expect(within(foot).getByRole("rowheader", { name: "Total" })).toBeVisible();
    await expect(foot.children[0]).toHaveTextContent("");
    await expect(within(foot).getByText(sum)).toBeVisible();
    await expect(within(foot).getByText("7 customers")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(within(foot).getByText(sum)).toBeVisible();
    // 스크롤 상자 바닥에 붙어 있다 (sticky 는 행이 아니라 칸에 걸린다)
    const scroller = table.parentElement as HTMLElement;
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    const cell = foot.children[1] as HTMLElement;
    // 바닥 = 보이는 영역의 아래 끝 (가로 스크롤 막대 위)
    const bottom =
      scroller.getBoundingClientRect().top + scroller.clientTop + scroller.clientHeight;
    await expect(Math.round(cell.getBoundingClientRect().bottom)).toBe(Math.round(bottom));
  },
};

export const NoSummaryWhenEmpty: StoryObj = {
  render: () => (
    <DataTable label="Orders" rows={[]} columns={WITH_SUMMARY} getRowId={(o: Order) => o.id} />
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("tfoot")).toBeNull();
    await expect(within(canvasElement).getByText("No results")).toBeVisible();
  },
};

export const CompactRows: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      <DataTable
        label="Comfortable"
        rows={ORDERS.slice(0, 3)}
        columns={COLUMNS}
        getRowId={(o) => o.id}
      />
      <DataTable
        label="Compact"
        rows={ORDERS.slice(0, 3)}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        density="compact"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rowHeight = (name: string) =>
      canvas.getByRole("table", { name }).querySelector("tbody tr")!.getBoundingClientRect().height;
    // 위아래 여백이 10px → 4px, 한 행이 12px 낮다
    await expect(Math.round(rowHeight("Comfortable") - rowHeight("Compact"))).toBe(12);
    // 머리글 줄은 그대로
    const head = (name: string) =>
      canvas.getByRole("table", { name }).querySelector("thead tr")!.getBoundingClientRect().height;
    await expect(head("Compact")).toBe(head("Comfortable"));
  },
};

export const RowsExpandInPlace: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS}
      columns={COLUMNS.map((c) =>
        c.id === "id" ? Object.assign({}, c, { pin: "start" as const }) : c,
      )}
      getRowId={(o) => o.id}
      selectable
      rowLabel={(o) => o.id}
      onRowOpen={() => {}}
      renderExpanded={(o) => (
        <p style={{ margin: 0 }}>
          Placed by {o.customer} on {o.placed}.
        </p>
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: "Show details for ORD-1002" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    // 이름이 바뀌고, 펼친 내용이 바로 아래 행에 전체 폭으로
    await expect(toggle).toHaveAccessibleName("Hide details for ORD-1002");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "")!;
    await expect(panel).toHaveTextContent("Placed by Grace on 2026-11-02.");
    await expect(panel.closest("tr")?.previousElementSibling).toBe(toggle.closest("tr"));
    await expect(Number(panel.getAttribute("colspan"))).toBe(COLUMNS.length + 2);
    // 펼치기는 행 열기가 아니다 — 고정 열 다음 칸들도 그대로
    await expect(canvas.queryByRole("dialog")).toBeNull();
    // 쪽을 넘겼다 돌아와도 펼친 채
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.queryByText(/Placed by Grace on 2026-11-02/)).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Previous page" }));
    await expect(canvas.getByText("Placed by Grace on 2026-11-02.")).toBeVisible();
    // 다시 누르면 접힌다
    await userEvent.click(canvas.getByRole("button", { name: "Hide details for ORD-1002" }));
    await expect(canvas.queryByText("Placed by Grace on 2026-11-02.")).toBeNull();
  },
};

const headerWidth = (root: HTMLElement, name: string) =>
  Math.round(
    within(root)
      .getByRole("columnheader", { name: new RegExp(`^${name}`) })
      .getBoundingClientRect().width,
  );

// 주문 번호 열은 끌 수 없게
const RESIZE_COLUMNS: DataTableColumn<Order>[] = [
  { ...COLUMNS[0]!, resizable: false },
  ...COLUMNS.slice(1),
];
const onWidths = fn();

function Resizable({ onChange }: { onChange?: (widths: Record<string, number>) => void }) {
  const [widths, setWidths] = useState<Record<string, number>>({ note: 120 });
  return (
    <DataTable
      label="Orders"
      rows={ORDERS.slice(0, 5)}
      columns={RESIZE_COLUMNS}
      getRowId={(o) => o.id}
      resizableColumns
      columnWidths={widths}
      onColumnWidthsChange={(next) => {
        setWidths(next);
        onChange?.(next);
      }}
    />
  );
}

export const ColumnsResizeWithKeys: StoryObj = {
  render: () => <Resizable onChange={onWidths} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 끌 수 없게 한 열에는 손잡이가 없다
    await expect(canvas.queryByRole("separator", { name: "Resize Order" })).toBeNull();
    // 정해 둔 너비는 내용보다 좁아도 그 너비
    await expect(headerWidth(canvasElement, "Note")).toBe(120);

    const handle = canvas.getByRole("separator", { name: "Resize Customer" });
    const before = headerWidth(canvasElement, "Customer");
    await expect(handle).toHaveAttribute("aria-valuenow", String(before));
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(headerWidth(canvasElement, "Customer")).toBe(before + 16));
    await waitFor(() => expect(handle).toHaveAttribute("aria-valuenow", String(before + 16)));
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    await expect(onWidths).toHaveBeenLastCalledWith({ note: 120, customer: before + 16 - 64 });
    // Enter 는 원래(내용) 너비로
    await userEvent.keyboard("{Enter}");
    await expect(onWidths).toHaveBeenLastCalledWith({ note: 120 });
    await waitFor(() => expect(headerWidth(canvasElement, "Customer")).toBe(before));
  },
};

export const ColumnsResizeByDragging: StoryObj = {
  render: () => <Resizable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("separator", { name: "Resize Total" });
    const before = headerWidth(canvasElement, "Total");
    const box = handle.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle, coords: { clientX: x, clientY: y } },
      { target: handle, coords: { clientX: x + 40, clientY: y } },
      { keys: "[/MouseLeft]", target: handle, coords: { clientX: x + 40, clientY: y } },
    ]);
    await waitFor(() => expect(headerWidth(canvasElement, "Total")).toBe(before + 40));
    // 다시 눌러도 정렬되지 않는다 — 손잡이는 정렬 버튼 밖
    await expect(canvas.getByRole("columnheader", { name: /^Total/ })).not.toHaveAttribute(
      "aria-sort",
    );
    await userEvent.dblClick(handle);
    await waitFor(() => expect(headerWidth(canvasElement, "Total")).toBe(before));
  },
};

const PINNED_PAIR: DataTableColumn<Order>[] = [
  { ...COLUMNS[0]!, pin: "start" },
  { ...COLUMNS[1]!, pin: "start" },
  ...COLUMNS.slice(2),
];

export const ResizingAPinnedColumnMovesTheNext: StoryObj = {
  render: () => (
    <DataTable
      label="Orders"
      rows={ORDERS.slice(0, 3)}
      columns={PINNED_PAIR}
      getRowId={(o) => o.id}
      resizableColumns
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const customer = canvas.getByRole("columnheader", { name: /^Customer/ });
    const offset = () => customer.style.insetInlineStart;
    const before = offset();
    canvas.getByRole("separator", { name: "Resize Order" }).focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    // 표 너비(100%)는 그대로라도 두 번째 고정 열의 자리가 첫 열 너비만큼 옮겨 간다
    await waitFor(() => expect(offset()).toBe(`${Number.parseFloat(before) + 64}px`));
  },
};

function GrowingOrders() {
  const [rows, setRows] = useState(ORDERS.slice(0, 3));
  return (
    <>
      <button
        type="button"
        onClick={() => setRows((all) => [...all, { ...ORDERS[0]!, id: "ORD-0001", total: 1 }])}
      >
        Add order
      </button>
      <DataTable
        label="Orders"
        rows={rows}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        selectable
        defaultSort={{ column: "total", direction: "asc" }}
      />
    </>
  );
}

export const SortFollowsNewRows: StoryObj = {
  render: () => <GrowingOrders />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 정렬은 행이 바뀔 때 다시 — 선택처럼 다른 상태가 바뀌어도 순서는 그대로
    await userEvent.click(canvas.getAllByRole("checkbox")[1]!);
    const before = columnCells(canvasElement, 1);
    await userEvent.click(canvas.getByRole("button", { name: "Add order" }));
    await expect(columnCells(canvasElement, 1)[0]).toBe("ORD-0001");
    await expect(columnCells(canvasElement, 1).slice(1)).toEqual(before);
  },
};

function ResizableBox() {
  const [width, setWidth] = useState(300);
  return (
    <>
      <button type="button" onClick={() => setWidth(width === 300 ? 700 : 300)}>
        Toggle width
      </button>
      <div style={{ width }}>
        <DataTable
          label="Orders"
          rows={ORDERS.slice(0, 3)}
          columns={[{ ...COLUMNS[0]!, pin: "start" }, ...COLUMNS.slice(1), ACTIONS]}
          getRowId={(o) => o.id}
          selectable
        />
      </div>
    </>
  );
}

export const NarrowBoxUnpins: StoryObj = {
  render: () => <ResizableBox />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const order = canvas.getByRole("columnheader", { name: "Order" });
    const actions = canvas.getByRole("columnheader", { name: "Actions" });
    const select = canvas
      .getByRole("checkbox", { name: "Select all rows on this page" })
      .closest("th")!;
    // 300px: 체크박스·주문·작업 열이 절반을 넘는다 — 모두 다른 열과 함께 스크롤
    await waitFor(() => expect(order).not.toHaveAttribute("data-pin"));
    await expect(actions).not.toHaveAttribute("data-pin");
    await expect(select).not.toHaveAttribute("data-pin");
    // 넓어지면 다시 붙는다
    await userEvent.click(canvas.getByRole("button", { name: "Toggle width" }));
    await waitFor(() => expect(order).toHaveAttribute("data-pin", "start"));
    await expect(actions).toHaveAttribute("data-pin", "end");
    await expect(select).toHaveAttribute("data-pin", "start");
  },
};

function LegacyPicker() {
  const [hidden, setHidden] = useState<string[]>(["note"]);
  return (
    <>
      {/* 옛 이름 — 1.0 전까지 그대로 동작해야 한다 */}
      <DataTableColumnPicker columns={COLUMNS} hidden={hidden} onHiddenChange={setHidden} />
      <output>{hidden.join(",")}</output>
    </>
  );
}

export const DeprecatedPickerNamesStillWork: StoryObj = {
  render: () => <LegacyPicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    const note = await canvas.findByRole("checkbox", { name: "Note" });
    await expect(note).not.toBeChecked();
    await userEvent.click(note);
    // 보이게 하면 숨긴 열이 없다
    await waitFor(() => expect(canvas.getByRole("status").textContent).toBe(""));
  },
};

interface Word {
  id: string;
}
const WORDS: Word[] = [{ id: "Zeta" }, { id: "Äpple" }, { id: "Alpha" }];
const WORD_COLUMNS: DataTableColumn<Word>[] = [
  { id: "word", header: "Word", cell: (w) => w.id, sortValue: (w) => w.id },
];

export const LocaleSetsTheTextOrder: StoryObj = {
  render: () => (
    <>
      <DataTable
        label="English"
        locale="en"
        rows={WORDS}
        columns={WORD_COLUMNS}
        getRowId={(w) => w.id}
        defaultSort={{ column: "word", direction: "asc" }}
      />
      <DataTable
        label="Swedish"
        locale="sv"
        rows={WORDS}
        columns={WORD_COLUMNS}
        getRowId={(w) => w.id}
        defaultSort={{ column: "word", direction: "asc" }}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const words = (name: string) =>
      Array.from(
        within(canvasElement).getByRole("table", { name }).querySelectorAll("tbody td"),
        (cell) => cell.textContent,
      );
    // 스웨덴어에서 Ä 는 Z 뒤의 글자, 영어에서는 A 와 함께
    await expect(words("English")).toEqual(["Alpha", "Äpple", "Zeta"]);
    await expect(words("Swedish")).toEqual(["Alpha", "Zeta", "Äpple"]);
  },
};

function ReorderableTable() {
  const [order, setOrder] = useState<string[]>([]);
  return (
    <>
      <DataTableColumnPicker
        columns={RESIZE_COLUMNS}
        columnOrder={order}
        onColumnOrderChange={setOrder}
      />
      <DataTable
        label="Orders"
        rows={ORDERS.slice(0, 3)}
        columns={RESIZE_COLUMNS}
        getRowId={(o) => o.id}
        columnOrder={order}
      />
    </>
  );
}

const headers = (root: HTMLElement) =>
  within(root)
    .getAllByRole("columnheader")
    // 정렬 표시(↑↓)는 빼고 이름만
    .map((th) => th.textContent?.replaceAll(/[↑↓]/g, "").trim());

export const ColumnsMoveWithButtons: StoryObj = {
  render: () => <ReorderableTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await expect(headers(canvasElement)).toEqual(["Order", "Customer", "Status", "Total", "Note"]);
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    // 맨 위에서는 위로, 맨 아래에서는 아래로가 꺼진다
    await expect(await page.findByRole("button", { name: "Move Order up" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move Note down" })).toBeDisabled();

    const down = page.getByRole("button", { name: "Move Customer down" });
    await userEvent.click(down);
    await expect(headers(canvasElement)).toEqual(["Order", "Status", "Customer", "Total", "Note"]);
    // 옮긴 뒤에도 같은 열의 같은 버튼에 포커스 — 계속 누르면 계속 옮겨 간다
    await waitFor(() =>
      expect(page.getByRole("button", { name: "Move Customer down" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}{Enter}");
    await expect(headers(canvasElement)).toEqual(["Order", "Status", "Total", "Note", "Customer"]);
    // 끝에 닿아 아래로가 꺼지면 위로 버튼으로
    await waitFor(() =>
      expect(page.getByRole("button", { name: "Move Customer up" })).toHaveFocus(),
    );
  },
};

const resetColumns = fn();

export const PickerResetsColumns: StoryObj = {
  render: () => (
    <DataTableColumnPicker
      columns={COLUMNS}
      hiddenColumns={["note"]}
      onHiddenColumnsChange={() => {}}
      onReset={resetColumns}
    />
  ),
  play: async ({ canvasElement }) => {
    resetColumns.mockClear();
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    // onReset 이 있을 때만 목록 끝에 버튼
    await userEvent.click(await page.findByRole("button", { name: "Reset columns" }));
    await expect(resetColumns).toHaveBeenCalledOnce();
  },
};
