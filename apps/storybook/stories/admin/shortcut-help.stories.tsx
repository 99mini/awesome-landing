import { ShortcutHelp, type AdminCommand } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

// CommandMenu 에 넘기는 명령 그대로 — 단축키 없는 것은 목록에서 빠지고, 하위 명령도 펼친다
const COMMANDS: AdminCommand[] = [
  { id: "orders", label: "Go to orders", group: "Navigation", shortcut: "g o" },
  { id: "overview", label: "Go to overview", group: "Navigation", shortcut: "g h" },
  { id: "settings", label: "Open settings", group: "Navigation" },
  {
    id: "export",
    label: "Export",
    group: "Actions",
    children: [{ id: "csv", label: "Download orders as CSV", shortcut: "mod+shift+e" }],
  },
  { id: "search", label: "Open the command menu", shortcut: "mod+k" },
];

const meta = {
  title: "Admin/ShortcutHelp",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

const isOpen = (el: HTMLElement) => el.querySelector("dialog")?.hasAttribute("open") === true;

function Page() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <label>
        Note <input />
      </label>
      <button type="button" onClick={() => setOpen(true)}>
        Shortcuts
      </button>
      <ShortcutHelp shortcuts={COMMANDS} open={open} onOpenChange={setOpen} />
    </>
  );
}

export const QuestionMarkOpensTheList: StoryObj = {
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 입력 중의 ? 는 글자일 뿐 — 열지 않는다
    await userEvent.type(canvas.getByRole("textbox", { name: "Note" }), "why?");
    await expect(isOpen(canvasElement)).toBe(false);

    const opener = canvas.getByRole("button", { name: "Shortcuts" });
    opener.focus();
    await userEvent.keyboard("?");
    const dialog = canvas.getByRole("dialog", { name: "Keyboard shortcuts" });
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));

    // 처음 나온 순서대로 묶고, 묶음 없는 것은 "General"
    const groups = within(dialog)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    await expect(groups).toEqual(["Navigation", "Actions", "General"]);
    // 단축키 없는 명령은 빠진다
    await expect(within(dialog).queryByText("Open settings")).toBeNull();
    // 하위 명령도 나오고, 키는 기기에 맞게
    const csv = within(dialog).getByText("Download orders as CSV").closest("div") as HTMLElement;
    await expect(csv.querySelector("kbd")?.textContent).toMatch(/^(⌘⇧E|Ctrl\+Shift\+E)$/);
    await expect(within(dialog).getByText("G O").tagName).toBe("KBD");

    // Esc 로 닫으면 포커스가 돌아온다
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
    await expect(opener).toHaveFocus();

    // 버튼으로도 열고, 닫기 버튼으로 닫는다
    await userEvent.click(opener);
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
  },
};

export const HotkeyCanBeTurnedOff: StoryObj = {
  render: () => <ShortcutHelp shortcuts={COMMANDS} hotkey={false} />,
  play: async ({ canvasElement }) => {
    await userEvent.keyboard("?");
    await expect(isOpen(canvasElement)).toBe(false);
  },
};

export const OpenList: StoryObj = {
  render: () => <ShortcutHelp shortcuts={COMMANDS} defaultOpen />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));
  },
};
