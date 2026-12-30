import { DataTable, downloadCsv, toCsv, type DataTableColumn } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

interface Row {
  id: string;
  customer: string;
  total: number;
  placed: Date | null;
  note: string | null;
}

// 예시 데이터 — 따옴표·쉼표·줄바꿈·수식처럼 보이는 값을 일부러 넣었다
const ROWS: Row[] = [
  {
    id: "ORD-1",
    customer: "Grace",
    total: 120,
    placed: new Date("2026-12-01T00:00:00Z"),
    note: null,
  },
  {
    id: "ORD-2",
    customer: 'Ada "the first", Lovelace',
    total: -15,
    placed: null,
    note: "line one\nline two",
  },
  { id: "ORD-3", customer: '=HYPERLINK("x")', total: 0, placed: null, note: "@mention" },
];

const COLUMNS: DataTableColumn<Row>[] = [
  { id: "id", header: "Order", cell: (r) => r.id, sortValue: (r) => r.id },
  { id: "customer", header: "Customer", cell: (r) => r.customer, sortValue: (r) => r.customer },
  {
    id: "total",
    header: <span>Total</span>,
    title: "Total (USD)",
    cell: (r) => `$${r.total}`,
    sortValue: (r) => r.total,
    align: "end",
  },
  {
    id: "placed",
    header: "Placed",
    cell: (r) => r.placed?.toDateString(),
    sortValue: (r) => r.placed,
  },
  // 정렬은 없지만 CSV 에는 넣는다
  { id: "note", header: "Note", cell: (r) => r.note, exportValue: (r) => r.note },
  // 값이 없는 열(작업 버튼)은 빠진다
  { id: "actions", header: "Actions", cell: () => <button type="button">Edit</button> },
];

const meta = {
  title: "Admin/CSV export",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

function Exporter() {
  const [hidden] = useState<readonly string[]>(["note"]);
  return (
    <>
      <button
        type="button"
        onClick={() => downloadCsv("orders", toCsv(ROWS, COLUMNS, { hiddenColumns: hidden }))}
      >
        Export CSV
      </button>
      <DataTable
        label="Orders"
        rows={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        hiddenColumns={hidden}
      />
    </>
  );
}

export const FromColumnDefinitions: StoryObj = {
  render: () => <Exporter />,
  play: async () => {
    const csv = toCsv(ROWS, COLUMNS);
    await expect(csv.split("\r\n")).toEqual([
      // 머리줄은 열 이름(title), 값 없는 열은 없다
      "Order,Customer,Total (USD),Placed,Note",
      "ORD-1,Grace,120,2026-12-01T00:00:00.000Z,",
      // 쉼표·따옴표·줄바꿈은 따옴표로 감싸고 따옴표는 두 번
      'ORD-2,"Ada ""the first"", Lovelace",-15,,"line one\nline two"',
      // 수식처럼 읽힐 문자열은 앞에 ' — 숫자(-15)는 그대로
      'ORD-3,"\'=HYPERLINK(""x"")",0,,\'@mention',
      "",
    ]);
    // 다른 구분자
    await expect(toCsv(ROWS.slice(0, 1), COLUMNS.slice(0, 2), { separator: ";" })).toBe(
      "Order;Customer\r\nORD-1;Grace\r\n",
    );
  },
};

export const DownloadsVisibleColumns: StoryObj = {
  render: () => <Exporter />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 실제 내려받기 대신 만든 Blob 과 파일 이름을 가로챈다
    const blobs: Blob[] = [];
    const names: string[] = [];
    const create = URL.createObjectURL;
    const click = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (blob) => {
      blobs.push(blob as Blob);
      return "blob:story";
    };
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      names.push(this.download);
    };
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Export CSV" }));
      await waitFor(() => expect(blobs).toHaveLength(1));
      await expect(names).toEqual(["orders.csv"]);
      const blob = blobs[0] as Blob;
      await expect(blob.type).toBe("text/csv;charset=utf-8");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      // UTF-8 BOM 으로 시작해 스프레드시트가 한글·기호를 바로 읽는다
      await expect(Array.from(bytes.subarray(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
      const text = new TextDecoder().decode(bytes.slice(3));
      // 숨긴 열(Note)은 빠진다
      await expect(text.split("\r\n")[0]).toBe("Order,Customer,Total (USD),Placed");
      // 임시 링크는 남지 않는다
      await expect(document.querySelector("a[download]")).toBeNull();
    } finally {
      URL.createObjectURL = create;
      HTMLAnchorElement.prototype.click = click;
    }
  },
};
