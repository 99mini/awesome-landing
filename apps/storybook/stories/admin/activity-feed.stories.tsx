import { ActivityFeed, type ActivityFeedItem } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

// 예시 기록 — 시각이 고정이라 매번 같다 (기준 시각 NOW, 묶음은 UTC)
const NOW = "2026-12-28T18:00:00Z";
const ITEMS: ActivityFeedItem[] = [
  {
    id: "1",
    time: "2026-12-28T16:20:00Z",
    actor: "Grace",
    action: "refunded ORD-2041",
    tone: "danger",
  },
  {
    id: "2",
    time: "2026-12-28T09:05:00Z",
    actor: "Linus",
    action: "marked ORD-2039 as paid",
    tone: "success",
  },
  {
    id: "3",
    time: "2026-12-27T22:40:00Z",
    actor: "Ada",
    action: "changed the shipping address",
    details: "12 Elm Street, Busan",
  },
  {
    id: "4",
    time: "2026-12-24T11:00:00Z",
    action: "Warehouse closed for the holidays",
    tone: "warning",
  },
];

const OLDER: ActivityFeedItem[] = [
  { id: "5", time: "2026-12-20T08:30:00Z", actor: "Ken", action: "invited Barbara", tone: "info" },
];

const meta = {
  title: "Admin/ActivityFeed",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const GroupedByDay: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <ActivityFeed items={ITEMS} now={NOW} locale="en-US" timeZone="UTC" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const headings = canvas.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    await expect(headings).toEqual(["Today", "Yesterday", "Thu, December 24"]);
    // 묶음마다 순서 있는 목록, 들어온 순서(새 것 먼저) 그대로
    const lists = canvas.getAllByRole("list");
    await expect(within(lists[0] as HTMLElement).getAllByRole("listitem")).toHaveLength(2);
    // 시각은 기계가 읽을 수 있게
    const time = canvasElement.querySelector("time");
    await expect(time).toHaveAttribute("datetime", "2026-12-28T16:20:00Z");
    await expect(time).toHaveTextContent("4:20 PM");
    await expect(canvas.getByText("12 Elm Street, Busan")).toBeVisible();
    // 이름 붙은 영역(랜드마크)을 늘리지 않는다
    await expect(canvas.queryAllByRole("region")).toHaveLength(0);
  },
};

function Paged() {
  const [items, setItems] = useState(ITEMS);
  const [loading, setLoading] = useState(false);
  return (
    <ActivityFeed
      items={items}
      now={NOW}
      locale="en-US"
      timeZone="UTC"
      hasMore={items.length === ITEMS.length}
      loading={loading}
      onLoadMore={() => {
        setLoading(true);
        setTimeout(() => {
          setItems([...ITEMS, ...OLDER]);
          setLoading(false);
        }, 50);
      }}
    />
  );
}

export const ShowMore: StoryObj = {
  render: () => <Paged />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Show more" }));
    await expect(canvas.getByRole("button", { name: "Loading…" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(await canvas.findByText("invited Barbara")).toBeVisible();
    // 더 없으면 버튼이 사라진다
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const Empty: StoryObj = {
  render: () => <ActivityFeed items={[]} now={NOW} timeZone="UTC" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No activity yet.")).toBeVisible();
  },
};

export const UnreadableTimeDoesNotBreakTheFeed: StoryObj = {
  render: () => (
    <ActivityFeed
      items={[...ITEMS.slice(0, 1), { id: "x", time: "yesterday-ish", action: "imported a file" }]}
      now={NOW}
      locale="en-US"
      timeZone="UTC"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 읽을 수 없는 시각은 제목 없는 묶음에 원문 그대로
    await expect(canvas.getByText("imported a file")).toBeVisible();
    await expect(canvas.getByText("yesterday-ish")).toBeVisible();
    await expect(canvas.getAllByRole("heading")).toHaveLength(1);
  },
};
