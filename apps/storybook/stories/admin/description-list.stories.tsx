import { DescriptionList } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = {
  title: "Admin/DescriptionList",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** i 번째 이름 칸의 상자 */
const termBox = (terms: HTMLElement[], i: number) =>
  (terms[i] as HTMLElement).getBoundingClientRect();

// 예시 데이터 — 고정된 값
const ITEMS = [
  { id: "customer", term: "Customer", details: "Grace Kim" },
  { id: "status", term: "Status", details: "Paid" },
  { id: "total", term: "Total", details: "$240.00" },
  { id: "placed", term: "Placed", details: "Nov 3, 2026" },
];

export const NamesAndValues: StoryObj = {
  render: () => <DescriptionList items={ITEMS} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // <dl> 의 이름(dt)과 값(dd)으로 읽힌다
    const terms = canvas.getAllByRole("term");
    const values = canvas.getAllByRole("definition");
    await expect(terms.map((t) => t.textContent)).toEqual([
      "Customer",
      "Status",
      "Total",
      "Placed",
    ]);
    await expect(values[0]).toHaveTextContent("Grace Kim");
    // 기본은 한 열 — 항목이 위아래로 쌓인다
    const [a, b] = [termBox(terms, 0), termBox(terms, 1)];
    await expect(b.top).toBeGreaterThan(a.bottom);
    await expect(b.left).toBe(a.left);
  },
};

export const Columns: StoryObj = {
  render: () => <DescriptionList items={ITEMS} columns={2} />,
  play: async ({ canvasElement }) => {
    const terms = within(canvasElement).getAllByRole("term");
    const [a, b, c] = [termBox(terms, 0), termBox(terms, 1), termBox(terms, 2)];
    // 두 열: 둘째 항목은 같은 줄 오른쪽, 셋째는 다음 줄 왼쪽
    await expect(b.top).toBe(a.top);
    await expect(b.left).toBeGreaterThan(a.right);
    await expect(c.left).toBe(a.left);
    await expect(c.top).toBeGreaterThan(a.bottom);
  },
};

export const LongValuesWrap: StoryObj = {
  render: () => (
    <div style={{ width: 240 }}>
      <DescriptionList
        columns={2}
        items={[
          { term: "Email", details: "bartholomew.montgomery-fitzgerald@larkspur.example" },
          { term: "Order", details: "ORD-2026-11-000123456789" },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector("dl") as HTMLElement;
    // 칸 안에서 줄바꿈해 목록 밖으로 넘치지 않는다
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    const rights = within(list)
      .getAllByRole("definition")
      .map((value) => value.getBoundingClientRect().right);
    await expect(Math.max(...rights)).toBeLessThanOrEqual(list.getBoundingClientRect().right + 0.5);
  },
};
