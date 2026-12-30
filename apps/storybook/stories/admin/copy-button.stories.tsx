import { CopyButton } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

interface Args {
  onCopy: (value: string) => void;
}

const meta = {
  title: "Admin/CopyButton",
  parameters: { layout: "padded" },
  args: { onCopy: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

// 클립보드를 가로챈다 — 테스트 브라우저의 권한과 상관없이
function stubClipboard(write: (text: string) => Promise<void>) {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: write },
  });
  return () => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
  };
}

export const CopiesAndSaysSo: Story = {
  render: (args) => (
    <p>
      ORD-2041 <CopyButton value="ORD-2041" label="Copy order ID" resetAfter={200} {...args} />
    </p>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const copied: string[] = [];
    const restore = stubClipboard(async (text) => {
      copied.push(text);
    });
    try {
      const button = canvas.getByRole("button", { name: "Copy order ID" });
      const width = button.getBoundingClientRect().width;
      await userEvent.click(button);
      await expect(copied).toEqual(["ORD-2041"]);
      await expect(args.onCopy).toHaveBeenCalledWith("ORD-2041");
      // 버튼 옆에 보이고 상태 영역이라 들린다 — 버튼 이름 · 너비는 그대로
      await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
      await expect(canvas.getByRole("status")).toBeVisible();
      await expect(button).toHaveAccessibleName("Copy order ID");
      await expect(button.getBoundingClientRect().width).toBe(width);
      // 잠시 뒤 원래대로
      await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(""));
    } finally {
      restore();
    }
  },
};

export const IconWithAName: Story = {
  render: (args) => (
    <CopyButton value="1Z999AA10123456784" label="Copy tracking number" {...args}>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="5" y="5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" />
        <path d="M3 11V3a1 1 0 0 1 1-1h7" fill="none" stroke="currentColor" />
      </svg>
    </CopyButton>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button")).toHaveAccessibleName(
      "Copy tracking number",
    );
  },
};

export const SaysWhenItFails: Story = {
  render: (args) => <CopyButton value="secret" label="Copy API key" {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const restore = stubClipboard(() => Promise.reject(new Error("denied")));
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Copy API key" }));
      await expect(canvas.getByRole("status")).toHaveTextContent("Couldn't copy");
      await expect(args.onCopy).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  },
};
