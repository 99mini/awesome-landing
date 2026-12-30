import { MetricCard } from "@99mini/admin-ui";
import { Sparkline } from "@99mini/admin-ui/charts";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

// 예시 값 — 고정
const REVENUE = [3, 4, 4, 6, 5, 7, 6, 8, 7, 9, 8, 11, 10, 12];
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const meta = {
  title: "Admin/Sparkline",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const InAMetricCard: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <MetricCard
        label="Revenue"
        value={money.format(12_000)}
        delta={{ value: "20%", trend: "up" }}
        comparison="vs last week"
      >
        <Sparkline
          label="Revenue, last 14 days"
          values={REVENUE.map((v) => v * 1000)}
          formatValue={(v) => money.format(v)}
          area
        />
      </MetricCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 그림이라 이름과, 값에서 계산한 요약을 읽는다
    const img = canvas.getByRole("img", { name: "Revenue, last 14 days" });
    await expect(img).toHaveAccessibleDescription(
      "From $3,000 to $12,000. Lowest $3,000, highest $12,000.",
    );
    // 마지막 값이 가장 높다 → 끝 점이 위 여백(3px)에 붙는다
    await waitFor(() => expect(img.querySelector("circle")).toHaveAttribute("cy", "3"));
    await expect(img.querySelectorAll("path")).toHaveLength(2);
  },
};

export const GapsAndEmpty: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 240 }}>
      <Sparkline label="Signups" values={[2, 3, null, 5, 4]} />
      <Sparkline label="Refunds" values={[]} />
      <Sparkline label="Flat" values={[4, 4, 4]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const signups = canvas.getByRole("img", { name: "Signups" });
    // 빈 값은 선을 끊는다 (M 이 두 번)
    await waitFor(() =>
      expect(signups.querySelector("path")?.getAttribute("d")?.match(/M/g)).toHaveLength(2),
    );
    const refunds = canvas.getByRole("img", { name: "Refunds" });
    await expect(refunds).toHaveAccessibleDescription("No data.");
    await expect(refunds.querySelector("path")).toBeNull();
    // 값이 모두 같으면 가운데 한 줄
    const flat = canvas.getByRole("img", { name: "Flat" });
    await expect(flat.querySelector("circle")).toHaveAttribute("cy", "16");
  },
};

function Resizable() {
  const [width, setWidth] = useState(300);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <button type="button" onClick={() => setWidth(120)}>
        Narrow
      </button>
      <div style={{ width, "--sparkline-color": "rgb(1, 2, 3)" } as CSSProperties}>
        <Sparkline label="Orders" values={REVENUE} />
      </div>
    </div>
  );
}

export const FollowsItsContainer: StoryObj = {
  render: () => <Resizable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const img = canvas.getByRole("img", { name: "Orders" });
    await waitFor(() => expect(img.getBoundingClientRect().width).toBe(300));
    // 색은 조상의 --sparkline-color 를 따른다
    await expect(getComputedStyle(img.querySelector("path") as Element).stroke).toBe(
      "rgb(1, 2, 3)",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Narrow" }));
    await waitFor(() => expect(img.getBoundingClientRect().width).toBe(120));
  },
};
