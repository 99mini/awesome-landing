import { ActivityFeed, DataTable, EmptyState, type DataTableColumn } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

interface Order {
  id: string;
  status: "Paid" | "Pending";
}

// 예시 데이터 — 고정
const ORDERS: Order[] = [
  { id: "ORD-1", status: "Paid" },
  { id: "ORD-2", status: "Paid" },
];

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id },
  { id: "status", header: "Status", cell: (o) => o.status },
];

const Inbox = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
  >
    <path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z" />
  </svg>
);

const meta = {
  title: "Admin/EmptyState",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const WithNextStep: StoryObj = {
  render: () => (
    <EmptyState
      icon={<Inbox />}
      title="No invoices yet"
      description="Invoices show up here once an order is paid."
      actions={<button type="button">Create invoice</button>}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3, name: "No invoices yet" })).toBeVisible();
    await expect(canvas.getByText(/once an order is paid/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Create invoice" })).toBeVisible();
    // 그림은 장식 — 읽히지 않는다
    await expect(canvasElement.querySelector("svg")?.closest("[aria-hidden]")).not.toBeNull();
  },
};

function Filtered() {
  const [status, setStatus] = useState<Order["status"] | null>("Pending");
  const rows = status ? ORDERS.filter((o) => o.status === status) : ORDERS;
  return (
    <DataTable
      label="Orders"
      rows={rows}
      columns={COLUMNS}
      getRowId={(o) => o.id}
      empty={
        <EmptyState
          headingLevel={4}
          title="No orders match these filters"
          description="Try another status, or clear the filters to see every order."
          actions={
            <button type="button" onClick={() => setStatus(null)}>
              Clear filters
            </button>
          }
        />
      }
    />
  );
}

export const InsideATable: StoryObj = {
  render: () => <Filtered />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Orders" });
    const heading = within(table).getByRole("heading", { level: 4 });
    await expect(heading).toHaveTextContent("No orders match these filters");
    // 다음 행동을 누르면 행이 돌아온다
    await userEvent.click(within(table).getByRole("button", { name: "Clear filters" }));
    await expect(within(table).getByText("ORD-1")).toBeVisible();
    await expect(within(table).queryByRole("heading")).toBeNull();
  },
};

export const InsideAnActivityFeed: StoryObj = {
  render: () => (
    <ActivityFeed
      items={[]}
      timeZone="UTC"
      empty={
        <EmptyState title="Nothing happened yet" description="Changes you make show up here." />
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Nothing happened yet" })).toBeVisible();
    // 기본 한 줄 문구는 대신 나오지 않는다
    await expect(canvas.queryByText("No activity yet.")).toBeNull();
  },
};

export const LongTitleWraps: StoryObj = {
  render: () => (
    <div style={{ width: 200 }}>
      <EmptyState title="Nothingmatchesthisverylongsearchtermthatkeepsgoing" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const heading = within(canvasElement).getByRole("heading");
    // 좁은 상자에서도 넘치지 않고 줄을 바꾼다
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth + 1);
  },
};
