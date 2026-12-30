import { DataTable, StatusBadge, type DataTableColumn, type StatusTone } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const TONES: { tone: StatusTone; label: string }[] = [
  { tone: "neutral", label: "Draft" },
  { tone: "info", label: "Scheduled" },
  { tone: "success", label: "Paid" },
  { tone: "warning", label: "Pending" },
  { tone: "danger", label: "Failed" },
];

const meta = {
  title: "Admin/StatusBadge",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const EveryTone: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      {TONES.map(({ tone, label }) => (
        <StatusBadge key={tone} tone={tone}>
          {label}
        </StatusBadge>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await Promise.all(TONES.map(({ label }) => expect(canvas.getByText(label)).toBeVisible()));
    // 색만으로 전하지 않는다 — tone 마다 아이콘 모양이 다르다
    const shapes = [...canvasElement.querySelectorAll("svg")].map((svg) => svg.innerHTML);
    await expect(new Set(shapes).size).toBe(TONES.length);
    // 아이콘은 장식, 이름은 글자
    const hidden = [...canvasElement.querySelectorAll("svg")].map((svg) =>
      svg.getAttribute("aria-hidden"),
    );
    await expect(hidden).toEqual(TONES.map(() => "true"));
  },
};

export const CustomOrNoIcon: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: 12 }}>
      <StatusBadge tone="success" icon={false}>
        Active
      </StatusBadge>
      <StatusBadge tone="warning" icon={<span aria-hidden="true">!</span>}>
        Expiring
      </StatusBadge>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("svg")).toHaveLength(0);
    await expect(within(canvasElement).getByText("!")).toBeInTheDocument();
  },
};

interface Payment {
  id: string;
  status: "Paid" | "Pending" | "Failed";
}

const TONE: Record<Payment["status"], StatusTone> = {
  Paid: "success",
  Pending: "warning",
  Failed: "danger",
};

const COLUMNS: DataTableColumn<Payment>[] = [
  { id: "id", header: "Payment", cell: (p) => p.id },
  {
    id: "status",
    header: "Status",
    cell: (p) => <StatusBadge tone={TONE[p.status]}>{p.status}</StatusBadge>,
    sortValue: (p) => p.status,
  },
];

export const InATable: StoryObj = {
  render: () => (
    <DataTable
      label="Payments"
      rows={[
        { id: "PAY-1", status: "Paid" },
        { id: "PAY-2", status: "Pending" },
        { id: "PAY-3", status: "Failed" },
      ]}
      columns={COLUMNS}
      getRowId={(p) => p.id}
    />
  ),
  play: async ({ canvasElement }) => {
    const rows = within(canvasElement).getAllByRole("row");
    // 칸의 이름은 글자 그대로 읽힌다
    await expect(rows[3]).toHaveTextContent("PAY-3Failed");
    await expect(rows[3]?.querySelector("[data-tone]")).toHaveAttribute("data-tone", "danger");
  },
};
