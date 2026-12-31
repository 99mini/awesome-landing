import {
  CommandMenu,
  formatShortcut,
  navigationCommands,
  type AdminCommand,
  type AdminNavSection,
} from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";

const SECTIONS: AdminNavSection[] = [
  {
    id: "main",
    items: [
      { id: "overview", label: "Overview", href: "#overview" },
      { id: "orders", label: "Orders", href: "#orders" },
    ],
  },
  { id: "settings", label: "Settings", items: [{ id: "team", label: "Team", href: "#team" }] },
];

interface Args {
  exportOrders: () => void;
  invite: () => void;
  navigate: (href: string) => void;
}

const commands = (args: Args): AdminCommand[] => [
  {
    id: "export",
    label: "Export orders",
    group: "Actions",
    shortcut: "mod+shift+e",
    perform: args.exportOrders,
  },
  {
    id: "invite",
    label: "Invite teammate",
    group: "Actions",
    keywords: ["member", "user"],
    perform: args.invite,
  },
  { id: "go-orders", label: "Open orders", group: "Actions", shortcut: "g o", href: "#orders" },
  ...navigationCommands(SECTIONS),
];

const meta = {
  title: "Admin/CommandMenu",
  parameters: { layout: "padded" },
  args: { exportOrders: fn(), invite: fn(), navigate: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const render: Story["render"] = (args) => (
  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
    <CommandMenu
      commands={commands(args)}
      trigger="Search commands"
      onNavigate={(href) => args.navigate(href)}
    />
    <input aria-label="Notes" />
  </div>
);

const body = (el: HTMLElement) => within(el.ownerDocument.body);

export const Default: Story = { render };

export const RunsACommandAndRemembersIt: Story = {
  render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const page = body(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Search commands" }));
    await userEvent.type(await page.findByRole("combobox"), "teammate");
    await userEvent.keyboard("{Enter}");
    await expect(args.invite).toHaveBeenCalledTimes(1);

    // 다시 열면 방금 실행한 것이 맨 위 "Recent" 에
    await userEvent.click(canvas.getByRole("button", { name: "Search commands" }));
    const recent = await page.findByRole("group", { name: "Recent" });
    await expect(within(recent).getByRole("option")).toHaveTextContent("Invite teammate");
    await userEvent.keyboard("{Escape}");
  },
};

export const ShowsShortcutsNextToCommands: Story = {
  render,
  play: async ({ canvasElement }) => {
    const page = body(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Search commands" }));
    const option = await page.findByRole("option", { name: /Export orders/ });
    await expect(option).toHaveTextContent(formatShortcut("mod+shift+e"));
    await expect(page.getByRole("option", { name: /Open orders/ })).toHaveTextContent("G O");
    await userEvent.keyboard("{Escape}");
  },
};

const isApple = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

export const ShortcutsWorkWithTheMenuClosed: Story = {
  render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvasElement);
    // 순서 단축키: G 다음 O
    await userEvent.keyboard("go");
    await expect(args.navigate).toHaveBeenCalledWith("#orders");

    // 입력칸에서 글을 쓰는 중에는 조용하다
    await userEvent.type(canvas.getByRole("textbox", { name: "Notes" }), "go");
    await expect(args.navigate).toHaveBeenCalledTimes(1);

    // 수정 키가 있는 단축키는 입력 중에도 동작한다
    await userEvent.keyboard(
      isApple ? "{Meta>}{Shift>}e{/Shift}{/Meta}" : "{Control>}{Shift>}e{/Shift}{/Control}",
    );
    await expect(args.exportOrders).toHaveBeenCalledTimes(1);
  },
};

export const NavigationCommandsFollowTheSidebarLinks: Story = {
  render,
  play: async ({ args, canvasElement }) => {
    const page = body(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Search commands" }));
    // 사이드바 섹션이 그대로 묶음이 된다
    const settings = await page.findByRole("group", { name: "Settings" });
    await userEvent.click(within(settings).getByRole("option", { name: "Team" }));
    await expect(args.navigate).toHaveBeenCalledWith("#team");
  },
};

const KEY = "storybook-admin-command-menu";

export const KeepsRecentInStorage: Story = {
  render: (args) => (
    <CommandMenu
      commands={commands(args)}
      trigger="Search commands"
      storageKey={KEY}
      onNavigate={(href) => args.navigate(href)}
    />
  ),
  beforeEach: () => {
    localStorage.removeItem(KEY);
    return () => localStorage.removeItem(KEY);
  },
  play: async ({ canvasElement }) => {
    const page = body(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Search commands" }));
    await userEvent.click(await page.findByRole("option", { name: /Export orders/ }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY) ?? "[]")).toEqual(["export"]));
  },
};

function OpenFromAButton({ args }: { args: Args }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Find anything
      </button>
      <CommandMenu
        commands={commands(args)}
        trigger="Search commands"
        hotkey={false}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

export const OpensFromCode: Story = {
  render: (args) => <OpenFromAButton args={args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // 헤더의 다른 버튼에서도 연다
    await userEvent.click(canvas.getByRole("button", { name: "Find anything" }));
    const input = await body(canvasElement).findByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "Export{Enter}");
    await expect(args.exportOrders).toHaveBeenCalled();
    await waitFor(() => expect(body(canvasElement).queryByRole("combobox")).toBeNull());
  },
};
