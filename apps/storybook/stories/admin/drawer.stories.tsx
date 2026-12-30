import {
  DataTable,
  DescriptionList,
  Drawer,
  StatusBadge,
  type DataTableColumn,
} from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Pending";
  total: number;
}

// 예시 데이터 — 고정
const ORDERS: Order[] = [
  { id: "ORD-1", customer: "Grace", status: "Paid", total: 120 },
  { id: "ORD-2", customer: "Ada", status: "Pending", total: 80 },
  { id: "ORD-3", customer: "Linus", status: "Paid", total: 240 },
];

const tone = (o: Order) => (o.status === "Paid" ? "success" : "warning");

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer },
  {
    id: "status",
    header: "Status",
    cell: (o) => <StatusBadge tone={tone(o)}>{o.status}</StatusBadge>,
  },
  { id: "total", header: "Total", cell: (o) => `$${o.total}`, align: "end" },
];

interface Args {
  onOpen: (id: string) => void;
}

function Orders({ onOpen }: Args) {
  const [open, setOpen] = useState<Order | null>(null);
  // 닫히는 동안에도 내용을 그대로 두려고 마지막으로 연 행을 따로 든다
  const [current, setCurrent] = useState<Order | null>(null);
  return (
    <div style={{ minHeight: "150vh" }}>
      <DataTable
        label="Orders"
        rows={ORDERS}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        selectable
        rowLabel={(o) => o.id}
        currentRow={open?.id}
        onRowOpen={(order) => {
          onOpen(order.id);
          setOpen(order);
          setCurrent(order);
        }}
      />
      <Drawer
        open={open !== null}
        onOpenChange={(next) => {
          if (!next) setOpen(null);
        }}
        title={current?.id}
        description={current ? `Placed by ${current.customer}` : undefined}
        footer={
          <button type="button" onClick={() => setOpen(null)}>
            Done
          </button>
        }
      >
        {current && (
          <DescriptionList
            columns={2}
            items={[
              { term: "Customer", details: current.customer },
              {
                term: "Status",
                details: <StatusBadge tone={tone(current)}>{current.status}</StatusBadge>,
              },
              { term: "Total", details: `$${current.total}` },
            ]}
          />
        )}
      </Drawer>
    </div>
  );
}

const meta = {
  title: "Admin/Drawer",
  parameters: { layout: "padded" },
  args: { onOpen: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const closed = (el: HTMLElement) => el.querySelector("dialog")?.hasAttribute("open") === false;

export const OpensARecordFromTheTable: Story = {
  render: (args) => <Orders {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // 첫 칸이 버튼 — 키보드로 연다
    const open = canvas.getByRole("button", { name: "ORD-2" });
    open.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onOpen).toHaveBeenCalledWith("ORD-2");
    const panel = canvas.getByRole("dialog", { name: "ORD-2" });
    await expect(panel).toHaveAccessibleDescription("Placed by Ada");
    // 모달이라 포커스가 안으로 들어가고, 뒤 페이지는 스크롤되지 않는다
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    await expect(getComputedStyle(document.documentElement).overflow).toBe("hidden");
    // 필드는 dt / dd
    await expect(within(panel).getByText("Customer").tagName).toBe("DT");
    // 열린 행 표시
    await expect(open.closest("tr")).toHaveAttribute("aria-current", "true");
    // Esc 로 닫으면 연 버튼으로 돌아간다
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(closed(canvasElement)).toBe(true));
    await expect(open).toHaveFocus();
    await expect(getComputedStyle(document.documentElement).overflow).not.toBe("hidden");
  },
};

export const RowPressRulesAndBackdrop: Story = {
  render: (args) => <Orders {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // 체크박스를 누른 것은 열지 않는다
    await userEvent.click(canvas.getByRole("checkbox", { name: /ORD-1/ }));
    await expect(args.onOpen).not.toHaveBeenCalled();
    // 행의 빈 곳(고객 칸)을 누르면 연다
    await userEvent.click(canvas.getByText("Linus"));
    await expect(args.onOpen).toHaveBeenCalledWith("ORD-3");
    const panel = canvas.getByRole("dialog", { name: "ORD-3" });
    // 패널 안에서 누르기 시작해 배경에서 떼면(글자를 끌어 고를 때) 닫히지 않는다
    within(panel)
      .getByText("Customer")
      .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    panel.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    // React 가 그리고 효과까지 돌 틈을 준 뒤에도 열려 있다
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(panel).toHaveAttribute("open");
    // 배경에서 누르고 떼면 닫힌다 (대상이 다이얼로그 자신)
    panel.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    panel.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => expect(closed(canvasElement)).toBe(true));
    // 닫기 버튼으로도 닫힌다
    await userEvent.click(canvas.getByRole("button", { name: "ORD-1" }));
    const again = canvas.getByRole("dialog", { name: "ORD-1" });
    await userEvent.click(within(again).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(closed(canvasElement)).toBe(true));
  },
};

export const PressingARowReturnsFocusToIt: Story = {
  render: (args) => <Orders {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 행의 빈 곳(고객 칸)을 눌러 연다
    await userEvent.click(canvas.getByText("Ada"));
    const panel = canvas.getByRole("dialog", { name: "ORD-2" });
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    // 닫으면 페이지 맨 앞이 아니라 그 행의 열기 버튼으로 돌아온다
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(closed(canvasElement)).toBe(true));
    await expect(canvas.getByRole("button", { name: "ORD-2" })).toHaveFocus();
  },
};

function Sized({ size }: { size: "medium" | "large" }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer open={open} onOpenChange={setOpen} title={`A ${size} drawer`} size={size}>
      <p>Room for a table or a two-column form.</p>
    </Drawer>
  );
}

export const LargeIsWider: StoryObj = {
  render: () => <Sized size="large" />,
  play: async ({ canvasElement }) => {
    const panel = within(canvasElement).getByRole("dialog", { name: "A large drawer" });
    await waitFor(() => expect(panel).toHaveAttribute("open"));
    const width = panel.getBoundingClientRect().width;
    // 화면이 넓으면 720px, 좁으면 화면 - 32px 을 넘지 않는다
    await expect(Math.round(width)).toBe(Math.round(Math.min(720, window.innerWidth - 32)));
    await expect(panel).toHaveAttribute("data-size", "large");
  },
};

export const MediumByDefault: StoryObj = {
  render: () => <Sized size="medium" />,
  play: async ({ canvasElement }) => {
    const panel = within(canvasElement).getByRole("dialog", { name: "A medium drawer" });
    await waitFor(() => expect(panel).toHaveAttribute("open"));
    await expect(Math.round(panel.getBoundingClientRect().width)).toBe(
      Math.round(Math.min(480, window.innerWidth - 32)),
    );
  },
};
