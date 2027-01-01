import { FilterBar, SavedViews, sameFilters, type FilterValues } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

const meta = {
  title: "Admin/SavedViews",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

const VIEWS: { id: string; label: string; values: FilterValues; count: number }[] = [
  { id: "pending", label: "Needs action", values: { status: ["Pending"] }, count: 25 },
  { id: "refunded", label: "Refunded", values: { status: ["Refunded"] }, count: 12 },
  { id: "all", label: "All orders", values: {}, count: 139 },
];

function Orders() {
  const [values, setValues] = useState<FilterValues>({ status: ["Pending"] });
  const [views, setViews] = useState(VIEWS);
  const current = views.find((v) => sameFilters(v.values, values))?.id ?? null;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <SavedViews
        label="Order views"
        views={views}
        activeView={current}
        onViewSelect={(id) => setValues(views.find((v) => v.id === id)?.values ?? {})}
        onSave={() =>
          setViews((all) => [
            ...all,
            { id: `custom-${all.length}`, label: "My view", values, count: 3 },
          ])
        }
      />
      <FilterBar
        label="Order filters"
        filters={[
          { type: "search", id: "q", label: "Search orders" },
          {
            type: "select",
            id: "status",
            label: "Status",
            multiple: true,
            options: ["Paid", "Pending", "Refunded"].map((s) => ({ value: s, label: s })),
          },
        ]}
        values={values}
        onValuesChange={setValues}
      />
    </div>
  );
}

export const FollowsTheFilters: StoryObj = {
  render: () => <Orders />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Order views" });
    // 개수는 이름에 함께 읽힌다
    const pending = within(group).getByRole("button", { name: "Needs action 25" });
    await expect(pending).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(within(group).getByRole("button", { name: "All orders 139" }));
    await expect(within(group).getByRole("button", { name: "All orders 139" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(pending).toHaveAttribute("aria-pressed", "false");
    // 보기와 다른 필터 — 아무것도 눌리지 않고 저장 버튼이 나온다
    await expect(within(group).queryByRole("button", { name: "Save view" })).toBeNull();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search orders" }), "Ada");
    await expect(within(group).queryAllByRole("button", { pressed: true })).toHaveLength(0);
    await userEvent.click(within(group).getByRole("button", { name: "Save view" }));
    // 저장하면 새 보기가 지금 필터와 같아 눌리고, 저장 버튼은 사라진다
    await expect(within(group).getByRole("button", { name: "My view 3" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(within(group).queryByRole("button", { name: "Save view" })).toBeNull();
  },
};

export const SameFiltersIgnoresOrderAndEmptyValues: StoryObj = {
  render: () => <p>sameFilters</p>,
  play: async () => {
    await expect(sameFilters({ s: ["a", "b"] }, { s: ["b", "a"] })).toBe(true);
    await expect(sameFilters({ s: ["a"], q: "" }, { s: ["a"] })).toBe(true);
    await expect(sameFilters({ q: " ada " }, { q: "ada" })).toBe(true);
    await expect(sameFilters({ d: { start: "2026-12-01" } }, { d: { start: "2026-12-01" } })).toBe(
      true,
    );
    await expect(sameFilters({ s: ["a"] }, { s: ["a", "b"] })).toBe(false);
    await expect(sameFilters({ s: ["a"] }, {})).toBe(false);
    await expect(sameFilters({ d: { start: "2026-12-01" } }, { d: { end: "2026-12-01" } })).toBe(
      false,
    );
  },
};

export const SameFiltersKnowsNumberRanges: StoryObj = {
  render: () => <p>sameFilters</p>,
  play: async () => {
    await expect(sameFilters({ t: { min: 0 } }, { t: { min: 0 } })).toBe(true);
    await expect(sameFilters({ t: { min: 0 } }, {})).toBe(false);
    await expect(sameFilters({ t: { min: 5, max: 10 } }, { t: { min: 5 } })).toBe(false);
    await expect(sameFilters({ t: {} }, {})).toBe(true);
  },
};

export const DeprecatedNamesStillWork: StoryObj = {
  render: function Render() {
    const [current, setCurrent] = useState<string | null>("pending");
    // 옛 이름(current·onSelect) — 1.0 전까지 그대로 동작해야 한다
    return <SavedViews label="Order views" views={VIEWS} current={current} onSelect={setCurrent} />;
  },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group", { name: "Order views" });
    await expect(within(group).getByRole("button", { name: "Needs action 25" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(within(group).getByRole("button", { name: "Refunded 12" }));
    await expect(within(group).getByRole("button", { name: "Refunded 12" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
};
