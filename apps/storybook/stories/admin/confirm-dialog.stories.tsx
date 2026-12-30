import { ConfirmDialog } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

interface Args {
  onRefund: () => void;
}

const meta = {
  title: "Admin/ConfirmDialog",
  parameters: { layout: "padded" },
  args: { onRefund: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const isOpen = (el: HTMLElement) => el.querySelector("dialog")?.hasAttribute("open") === true;

function Refund({ onRefund }: Args) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Refund ORD-2041
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Refund ORD-2041?"
        tone="danger"
        labels={{ confirm: "Refund $120.00" }}
        onConfirm={onRefund}
      >
        <p>The customer gets $120.00 back. This cannot be undone.</p>
      </ConfirmDialog>
    </>
  );
}

export const AsksFirstAndStartsOnCancel: Story = {
  render: (args) => <Refund {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole("button", { name: "Refund ORD-2041" });
    await userEvent.click(opener);
    const dialog = canvas.getByRole("alertdialog", { name: "Refund ORD-2041?" });
    await expect(dialog).toHaveAccessibleDescription(
      "The customer gets $120.00 back. This cannot be undone.",
    );
    // 처음 포커스는 안전한 쪽
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus(),
    );
    await expect(within(dialog).getByRole("button", { name: "Refund $120.00" })).toHaveAttribute(
      "data-tone",
      "danger",
    );
    // 배경을 눌러도 닫히지 않는다
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(isOpen(canvasElement)).toBe(true);
    // Esc 는 취소 — 실행하지 않고 연 버튼으로 돌아간다
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
    await expect(args.onRefund).not.toHaveBeenCalled();
    await expect(opener).toHaveFocus();

    // 확인하면 실행하고 닫힌다
    await userEvent.click(opener);
    await userEvent.click(within(dialog).getByRole("button", { name: "Refund $120.00" }));
    await expect(args.onRefund).toHaveBeenCalledOnce();
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
  },
};

function Slow({ fail }: { fail: boolean }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Delete 12 orders
      </button>
      <output>{done ? "Deleted." : ""}</output>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setError("");
        }}
        title="Delete 12 orders?"
        tone="danger"
        confirmationText="DELETE"
        labels={{ confirm: "Delete" }}
        onConfirm={() =>
          new Promise<void>((resolve, reject) =>
            setTimeout(() => {
              if (fail) {
                setError("The server could not delete them. Try again.");
                reject(new Error("failed"));
              } else {
                setDone(true);
                resolve();
              }
            }, 80),
          )
        }
      >
        <p>They disappear from every report.</p>
        {error && <p role="alert">{error}</p>}
      </ConfirmDialog>
    </>
  );
}

export const TypeToConfirmAndWait: StoryObj = {
  render: () => <Slow fail={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete 12 orders" }));
    const dialog = canvas.getByRole("alertdialog", { name: "Delete 12 orders?" });
    const confirm = within(dialog).getByRole("button", { name: "Delete" });
    // 글자를 똑같이 입력해야 켜진다
    await expect(confirm).toBeDisabled();
    const input = within(dialog).getByRole("textbox", { name: "Type DELETE to confirm" });
    await userEvent.type(input, "delete");
    await expect(confirm).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, "DELETE{Enter}");
    // 끝날 때까지 바쁨 — 닫히지 않는다
    await expect(dialog).toHaveAttribute("aria-busy", "true");
    await expect(within(dialog).getByRole("button", { name: "Working…" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(isOpen(canvasElement)).toBe(true);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
    await expect(canvas.getByText("Deleted.")).toBeVisible();

    // 다시 열면 입력이 비어 있다
    await userEvent.click(canvas.getByRole("button", { name: "Delete 12 orders" }));
    await expect(within(dialog).getByRole("textbox")).toHaveValue("");
  },
};

export const StaysOpenWhenItFails: StoryObj = {
  render: () => <Slow fail />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete 12 orders" }));
    const dialog = canvas.getByRole("alertdialog");
    await userEvent.type(within(dialog).getByRole("textbox"), "DELETE{Enter}");
    // 실패하면 열린 채 오류를 보이고, 다시 누를 수 있다
    await expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "could not delete them",
    );
    await expect(isOpen(canvasElement)).toBe(true);
    await expect(dialog).not.toHaveAttribute("aria-busy");
    await expect(within(dialog).getByRole("button", { name: "Delete" })).toBeEnabled();
  },
};
