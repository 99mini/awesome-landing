import { BarList } from "@99mini/admin-ui/charts";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = {
  title: "Admin/Charts/BarList",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// 예시 데이터 — 고정
const CUSTOMERS = [
  { id: "grace", label: "Grace Kim", value: 1840 },
  { id: "linus", label: "Linus Oh", value: 1380 },
  { id: "ada", label: "Ada Park", value: 920 },
  { id: "ken", label: "Ken Yoon", value: 460 },
];

const bars = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("li > [aria-hidden] > *"), (bar) => bar);

export const RanksByValue: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <BarList
        label="Top customers by revenue"
        items={CUSTOMERS}
        formatValue={(v) => money.format(v)}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Top customers by revenue" });
    const rows = within(list).getAllByRole("listitem");
    await expect(rows).toHaveLength(4);
    // 이름과 값은 글자로 읽힌다 — 막대는 숨긴다
    await expect(rows[0]).toHaveTextContent("Grace Kim$1,840");
    // 가장 큰 값이 가득, 나머지는 그 비율
    const [first, second] = bars(canvasElement).map((b) => b.getBoundingClientRect().width);
    await expect(second! / first!).toBeCloseTo(1380 / 1840, 2);
    // 색은 계열 팔레트 1번 — 비어 있지 않다
    const color = getComputedStyle(bars(canvasElement)[0]!).backgroundColor;
    await expect(color).not.toBe("rgba(0, 0, 0, 0)");
  },
};

export const FixedMaxAndOddValues: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <BarList
        label="Seats used per team"
        max={10}
        items={[
          { id: "a", label: "Support", value: 12 },
          { id: "b", label: "Sales", value: 5 },
          { id: "c", label: "Refunds owed", value: -3 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [over, half, negative] = bars(canvasElement);
    const track = over!.parentElement!.getBoundingClientRect().width;
    // 최댓값을 넘으면 가득, 음수는 비우고 글자는 실제 값
    await expect(over!.getBoundingClientRect().width).toBeCloseTo(track, 0);
    await expect(half!.getBoundingClientRect().width).toBeCloseTo(track / 2, 0);
    await expect(negative!.getBoundingClientRect().width).toBe(0);
    await expect(within(canvasElement).getByText("-3")).toBeVisible();
  },
};

export const LongNamesWrap: StoryObj = {
  render: () => (
    <div style={{ width: 220 }}>
      <BarList
        label="Top products"
        items={[
          { id: "a", label: "Handmade ceramic pour-over coffee dripper, large", value: 32 },
          { id: "b", label: "Linen tea towel", value: 18 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list");
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth + 1);
  },
};

export const Empty: StoryObj = {
  render: () => <BarList label="Top customers" items={[]} empty="No paid orders yet." />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No paid orders yet.")).toBeVisible();
    await expect(within(canvasElement).queryByRole("list")).toBeNull();
  },
};
