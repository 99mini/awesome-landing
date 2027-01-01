import { FlowView, type FlowEdge, type FlowNode } from "@99mini/admin-ui/flow";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

// 구매 승인 흐름 예시
const NODES: FlowNode[] = [
  { id: "submit", label: "Request submitted", description: "Ada, Nov 3", status: "done" },
  { id: "manager", label: "Manager review", description: "Grace", status: "done" },
  { id: "finance", label: "Finance review", description: "Over $10,000", status: "active" },
  { id: "legal", label: "Legal review", status: "pending" },
  { id: "order", label: "Purchase order", status: "pending" },
];

const EDGES: FlowEdge[] = [
  { from: "submit", to: "manager" },
  { from: "manager", to: "finance", label: "over $10k" },
  { from: "manager", to: "legal" },
  { from: "finance", to: "order" },
  { from: "legal", to: "order" },
  // 고쳐 달라고 돌려보내면 처음으로 되돌아간다
  { from: "finance", to: "submit", label: "changes" },
];

interface Args {
  onNodeSelect: (node: FlowNode) => void;
}

const meta = {
  title: "Admin/Flow",
  parameters: { layout: "padded" },
  args: { onNodeSelect: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const items = (el: HTMLElement) =>
  within(within(el).getByRole("list", { name: "Purchase approval" })).getAllByRole("listitem");

export const ApprovalFlow: Story = {
  render: () => <FlowView label="Purchase approval" nodes={NODES} edges={EDGES} />,
  play: async ({ canvasElement }) => {
    const list = items(canvasElement);
    // 흐름 순서대로 읽힌다: 같은 단계의 노드는 나란히
    await expect(list.map((li) => li.textContent?.split(".")[0])).toEqual([
      "Request submittedAda, Nov 3Done",
      "Manager reviewGraceDone",
      "Finance reviewOver $10,000In progress",
      "Legal reviewNot started",
      "Purchase orderNot started",
    ]);
    // 선을 보지 않아도 어디로 이어지는지 말한다
    await expect(list[1]).toHaveTextContent("Leads to Finance review, Legal review");
    await expect(list[4]).toHaveTextContent("End of flow");
    // 같은 단계는 같은 열
    await expect(list[2]?.style.left).toBe(list[3]?.style.left);
  },
};

export const LoopsGoAroundTheNodes: Story = {
  render: () => <FlowView label="Purchase approval" nodes={NODES} edges={EDGES} />,
  play: async ({ canvasElement }) => {
    const back = canvasElement.querySelectorAll("path[data-back]");
    await expect(back).toHaveLength(1);
    // 되돌아가는 선이 있어도 첫 노드는 맨 앞 단계에 남는다
    await expect(items(canvasElement)[0]?.style.left).toBe("32px");
    // 지나간 길은 실선, 아직 아닌 길은 점선 — 나가는 노드의 상태를 단다
    const statuses = [...canvasElement.querySelectorAll("path[data-status]")].map((p) =>
      p.getAttribute("data-status"),
    );
    await expect(statuses).toContain("pending");
    await expect(statuses).toContain("done");
  },
};

function Selectable({ onNodeSelect }: Args) {
  const [selected, setSelected] = useState("finance");
  return (
    <FlowView
      label="Purchase approval"
      nodes={NODES}
      edges={EDGES}
      selectedNode={selected}
      onNodeSelect={(node) => {
        setSelected(node.id);
        onNodeSelect(node);
      }}
    />
  );
}

export const ArrowKeysFollowTheEdges: Story = {
  render: (args) => <Selectable {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const node = (name: RegExp) => canvas.getByRole("button", { name });
    // Tab 으로는 고른 노드 하나에 들어온다
    await userEvent.tab();
    await expect(node(/^Finance review/)).toHaveFocus();
    await expect(node(/^Finance review/)).toHaveAttribute("aria-pressed", "true");

    await userEvent.keyboard("{ArrowRight}");
    await expect(node(/^Purchase order/)).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(node(/^Finance review/)).toHaveFocus();
    // 같은 단계 안에서는 ↑/↓
    await userEvent.keyboard("{ArrowDown}");
    await expect(node(/^Legal review/)).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(node(/^Request submitted/)).toHaveFocus();

    await userEvent.keyboard("{End}{Enter}");
    await expect(args.onNodeSelect).toHaveBeenCalledWith(NODES[4]);
    await expect(node(/^Purchase order/)).toHaveAttribute("aria-pressed", "true");
  },
};

export const VerticalFlow: Story = {
  render: () => (
    <FlowView label="Purchase approval" direction="vertical" nodes={NODES} edges={EDGES} />
  ),
  play: async ({ canvasElement }) => {
    const list = items(canvasElement);
    const top = (i: number) => Number.parseFloat(list[i]?.style.top ?? "0");
    await expect(top(1)).toBeGreaterThan(top(0));
    await expect(top(2)).toBe(top(3));
    await expect(top(4)).toBeGreaterThan(top(2));
  },
};

export const WideFlowScrollsWithTheKeyboard: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <FlowView label="Purchase approval" nodes={NODES} edges={EDGES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 노드가 버튼이 아니어도 넘치면 Tab 으로 들어와 스크롤한다
    const region = canvas.getByRole("region", { name: "Purchase approval" });
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
};

export const DeprecatedSelectedStillWorks: Story = {
  // 옛 이름(selected) — 1.0 전까지 그대로 동작해야 한다
  render: () => (
    <FlowView
      label="Purchase approval"
      nodes={NODES}
      edges={EDGES}
      selected="legal"
      onNodeSelect={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /^Legal review/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
};
