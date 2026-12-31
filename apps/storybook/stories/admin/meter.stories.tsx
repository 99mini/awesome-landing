import { Meter } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = {
  title: "Admin/Meter",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// 채워진 비율 — 막대는 이 변수로 clip-path 를 계산한다
const filled = (meter: HTMLElement) =>
  Number(getComputedStyle(meter).getPropertyValue("--meter-share"));

export const ReadsAsAMeter: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      <Meter label="Storage" value={42} max={100} valueText={(v, m) => `${v} of ${m} GB`} />
      <Meter
        label="December revenue goal"
        value={13_200}
        max={10_000}
        formatValue={(v) => money.format(v)}
        tone="success"
        description="Goal reached: 132% of $10,000."
      />
      <Meter
        label="API requests"
        value={9_100}
        max={10_000}
        tone="warning"
        formatValue={(v) => v.toLocaleString("en-US")}
        description="91% used. Requests stop at the limit until the month ends."
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const storage = canvas.getByRole("meter", { name: "Storage" });
    await expect(storage).toHaveAttribute("aria-valuenow", "42");
    await expect(storage).toHaveAttribute("aria-valuetext", "42 of 100 GB");
    await expect(filled(storage)).toBeCloseTo(0.42);
    // 글자는 한 번만 읽힌다 (보이는 글자는 숨기고 valuetext 로)
    await expect(canvas.getByText("42 of 100 GB")).toHaveAttribute("aria-hidden", "true");

    // 목표를 넘으면 막대는 끝까지, 글자와 valuetext 는 실제 값
    const goal = canvas.getByRole("meter", { name: "December revenue goal" });
    await expect(goal).toHaveAttribute("aria-valuenow", "10000");
    await expect(goal).toHaveAttribute("aria-valuetext", "$13,200 of $10,000");
    await expect(goal).toHaveAccessibleDescription("Goal reached: 132% of $10,000.");
    await expect(filled(goal)).toBe(1);
    await expect(goal).toHaveAttribute("data-tone", "success");
  },
};

export const EmptyAndNegativeRange: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      <Meter label="Seats used" value={0} max={10} />
      <Meter label="Temperature" value={-5} min={-20} max={20} valueText={(v) => `${v} °C`} />
      <Meter label="Broken range" value={3} max={0} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(filled(canvas.getByRole("meter", { name: "Seats used" }))).toBe(0);
    await expect(filled(canvas.getByRole("meter", { name: "Temperature" }))).toBeCloseTo(0.375);
    // 범위가 없으면 비운다 (0 으로 나누지 않는다)
    await expect(filled(canvas.getByRole("meter", { name: "Broken range" }))).toBe(0);
  },
};

export const LongLabelWraps: StoryObj = {
  render: () => (
    <div style={{ width: 220 }}>
      <Meter label="Orders shipped within two business days" value={88} max={100} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.firstElementChild as HTMLElement;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
  },
};

export const DefaultTextGroupsDigits: StoryObj = {
  render: () => <Meter label="Requests" value={12500} max={50000} />,
  play: async ({ canvasElement }) => {
    // 기본 글은 자리 구분 — 차트의 기본 형식과 같다 (브라우저 언어를 따른다)
    const expected = `${(12500).toLocaleString()} of ${(50000).toLocaleString()}`;
    await expect(within(canvasElement).getByRole("meter")).toHaveAttribute(
      "aria-valuetext",
      expected,
    );
    // 예전 기본값(String)의 결과와는 다르다
    await expect(expected).not.toBe("12500 of 50000");
  },
};
