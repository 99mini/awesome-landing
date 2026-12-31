import { ActionMenu, DataTable, type DataTableColumn } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";

interface Args {
  view: (id: string) => void;
  refund: (id: string) => void;
  remove: (id: string) => void;
}

interface Order {
  id: string;
  customer: string;
}

// 예시 데이터 — 고정
const ORDERS: Order[] = [
  { id: "ORD-1", customer: "Grace" },
  { id: "ORD-2", customer: "Ada" },
];

const meta = {
  title: "Admin/ActionMenu",
  parameters: { layout: "padded" },
  args: { view: fn(), refund: fn(), remove: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const menuFor = (args: Args, id: string) => (
  <ActionMenu
    label={`Actions for ${id}`}
    items={[
      { id: "view", label: "View details", onSelect: () => args.view(id) },
      { id: "refund", label: "Refund", onSelect: () => args.refund(id) },
      { id: "archive", label: "Archive", onSelect: () => {}, disabled: true },
      { id: "delete", label: "Delete", tone: "danger", onSelect: () => args.remove(id) },
    ]}
  />
);

// 좁고 스크롤되는 표 안 — 메뉴가 스크롤 상자에 잘리지 않아야 한다
const render: Story["render"] = (args) => {
  const columns: DataTableColumn<Order>[] = [
    { id: "id", header: "Order", cell: (o) => o.id },
    { id: "customer", header: "Customer", cell: (o) => o.customer },
    { id: "actions", header: "Actions", cell: (o) => menuFor(args, o.id), pin: "end" },
  ];
  return <DataTable label="Orders" rows={ORDERS} columns={columns} getRowId={(o) => o.id} />;
};

const button = (canvas: ReturnType<typeof within>, id: string) =>
  canvas.getByRole("button", { name: `Actions for ${id}` });

export const KeyboardMovesAndRuns: Story = {
  render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = button(canvas, "ORD-2");
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = canvas.getByRole("menu", { name: "Actions for ORD-2" });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const item = (name: string) => within(menu).getByRole("menuitem", { name });
    await waitFor(() => expect(item("View details")).toHaveFocus());

    // ↑ 는 끝에서 돌아 마지막으로, Home 은 처음으로
    await userEvent.keyboard("{ArrowUp}");
    await expect(item("Delete")).toHaveFocus();
    await userEvent.keyboard("{Home}{ArrowDown}");
    await expect(item("Refund")).toHaveFocus();
    // 첫 글자로 찾기
    await userEvent.keyboard("d");
    await expect(item("Delete")).toHaveFocus();
    await expect(item("Delete")).toHaveAttribute("data-tone", "danger");

    // 비활성 항목은 포커스는 가지만 실행되지 않는다
    await userEvent.keyboard("a");
    await expect(item("Archive")).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(menu).toBeVisible();

    // Enter 로 실행하면 닫고 버튼으로 돌아간다
    await userEvent.keyboard("r{Enter}");
    await expect(args.refund).toHaveBeenCalledWith("ORD-2");
    await waitFor(() => expect(menu).not.toBeVisible());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const EscapeOutsideAndArrowUp: Story = {
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = button(canvas, "ORD-1");
    // ↑ 로 열면 마지막 항목
    trigger.focus();
    await userEvent.keyboard("{ArrowUp}");
    const menu = canvas.getByRole("menu", { name: "Actions for ORD-1" });
    await waitFor(() =>
      expect(within(menu).getByRole("menuitem", { name: "Delete" })).toHaveFocus(),
    );
    // Esc 는 닫고 버튼으로
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(menu).not.toBeVisible());
    await expect(trigger).toHaveFocus();

    // 바깥을 누르면 닫힌다
    await userEvent.click(trigger);
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.click(canvas.getByText("Grace"));
    await waitFor(() => expect(menu).not.toBeVisible());
  },
};

export const NotClippedByTheTable: Story = {
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(button(canvas, "ORD-2"));
    const menu = canvas.getByRole("menu", { name: "Actions for ORD-2" });
    // 맨 위 층에 떠서 표의 스크롤 상자 밖으로 나와도 보인다
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(true));
    const box = canvasElement.querySelector("table")?.parentElement?.getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    await expect(rect.bottom).toBeGreaterThan(box?.bottom ?? 0);
    // 버튼 바로 아래, 오른쪽 끝을 맞춘다
    const anchor = button(canvas, "ORD-2").getBoundingClientRect();
    await expect(Math.round(rect.top - anchor.bottom)).toBe(4);
    await expect(Math.round(rect.right)).toBe(Math.round(anchor.right));
  },
};

export const RightToLeftAlignsTheLeftEdge: Story = {
  render: (args) => <div dir="rtl">{render(args, {} as never)}</div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(button(canvas, "ORD-1"));
    const menu = canvas.getByRole("menu", { name: "Actions for ORD-1" });
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(true));
    // 오→왼 문서에서는 글 방향의 끝인 왼쪽 끝을 맞춘다
    const anchor = button(canvas, "ORD-1").getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    await expect(Math.round(rect.left)).toBe(Math.round(Math.max(8, anchor.left)));
  },
};

export const GroupsAreSeparated: Story = {
  render: (args) => (
    <ActionMenu
      label="Actions for ORD-3"
      items={[
        { id: "view", label: "View details", onSelect: () => args.view("ORD-3"), group: "view" },
        { id: "edit", label: "Edit", onSelect: () => {}, group: "view" },
        {
          id: "refund",
          label: "Refund",
          tone: "danger",
          onSelect: () => args.refund("ORD-3"),
          group: "danger",
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Actions for ORD-3" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = canvas.getByRole("menu", { name: "Actions for ORD-3" });
    // 묶음이 바뀌는 자리에만 구분선 하나
    const separators = within(menu).getAllByRole("separator");
    await expect(separators).toHaveLength(1);
    await expect(separators[0]?.previousElementSibling).toHaveTextContent("Edit");
    // 키보드 이동은 구분선을 건너뛴다
    await waitFor(() =>
      expect(within(menu).getByRole("menuitem", { name: "View details" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(within(menu).getByRole("menuitem", { name: "Refund" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
  },
};

function ControlledMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open from outside
      </button>
      <output>{open ? "open" : "closed"}</output>
      <ActionMenu
        label="Actions for ORD-1"
        open={open}
        onOpenChange={setOpen}
        items={[{ id: "view", label: "View", onSelect: () => {} }]}
      />
    </>
  );
}

export const OpensFromCode: Story = {
  render: () => <ControlledMenu />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    // 다른 버튼에서 열 수 있다 — 첫 항목에 포커스
    await userEvent.click(canvas.getByRole("button", { name: "Open from outside" }));
    await waitFor(() => expect(page.getByRole("menuitem", { name: "View" })).toHaveFocus());
    // 바깥을 누르면 onOpenChange(false) 로 닫힌다
    await userEvent.click(canvas.getByRole("status"));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("closed"));
    await expect(page.queryByRole("menuitem", { name: "View" })).toBeNull();
  },
};
