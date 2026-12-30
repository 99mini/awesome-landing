import { FormField, SettingsSection } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

interface Args {
  onSave: (values: { name: string; currency: string; email: string }) => void;
}

const meta = {
  title: "Admin/Settings",
  parameters: { layout: "padded" },
  args: { onSave: fn() },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

const input = {
  padding: "6px 8px",
  border: "1px solid GrayText",
  borderRadius: 6,
  font: "inherit",
};

function StoreSettings({ onSave }: Args) {
  const [name, setName] = useState("Awesome Store");
  const [currency, setCurrency] = useState("USD");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const nameError = name.trim() ? undefined : "Enter a store name.";
  const emailError =
    email && !email.includes("@") ? "Enter an email address like name@example.com." : undefined;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || emailError) return;
    onSave({ name, currency, email });
  };
  return (
    <form onSubmit={submit} noValidate>
      <SettingsSection
        title="Store"
        description="Shown on receipts and in emails to customers."
        footer={<button type="submit">Save changes</button>}
      >
        <FormField label="Store name" required error={submitted ? nameError : undefined}>
          {(control) => (
            <input
              {...control}
              style={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </FormField>
        <FormField label="Currency" hint="Used for every new order.">
          {(control) => (
            <select
              {...control}
              style={input}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option>USD</option>
              <option>EUR</option>
              <option>KRW</option>
            </select>
          )}
        </FormField>
        <FormField
          label="Support email"
          hint="Customers reply to this address."
          error={submitted ? emailError : undefined}
        >
          {(control) => (
            <input
              {...control}
              type="email"
              style={input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </FormField>
      </SettingsSection>
    </form>
  );
}

export const LabelsHintsAndErrors: Story = {
  render: (args) => <StoreSettings {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: "Store" })).toBeVisible();
    // 필수는 장식 별표 대신 이름에 "(required)" 로 읽힌다
    const name = canvas.getByRole("textbox", { name: "Store name (required)" });
    await expect(name).toBeRequired();
    await expect(canvas.getByRole("combobox", { name: "Currency" })).toHaveAccessibleDescription(
      "Used for every new order.",
    );

    // 비우고 저장하면 오류가 입력에 이어진다
    await userEvent.clear(name);
    const email = canvas.getByRole("textbox", { name: "Support email" });
    await userEvent.type(email, "nope");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(args.onSave).not.toHaveBeenCalled();
    await expect(name).toBeInvalid();
    await expect(name).toHaveAccessibleDescription("Enter a store name.");
    // 도움말 다음에 오류
    await expect(email).toHaveAccessibleDescription(
      "Customers reply to this address. Enter an email address like name@example.com.",
    );

    // 고치면 오류가 사라지고 저장된다
    await userEvent.type(name, "Corner Shop");
    await userEvent.clear(email);
    await userEvent.type(email, "help@corner.shop");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(name).not.toBeInvalid();
    await expect(args.onSave).toHaveBeenCalledWith({
      name: "Corner Shop",
      currency: "USD",
      email: "help@corner.shop",
    });
  },
};

const sides = (canvasElement: HTMLElement) => {
  const heading = within(canvasElement).getByRole("heading", { name: "Store" });
  const field = within(canvasElement).getByRole("textbox", { name: /Store name/ });
  return { heading: heading.getBoundingClientRect(), field: field.getBoundingClientRect() };
};

export const SideBySideWhenWide: Story = {
  render: (args) => (
    <div style={{ width: 800 }}>
      <StoreSettings {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { heading, field } = sides(canvasElement);
    // 제목은 왼쪽, 필드는 오른쪽
    await expect(field.left).toBeGreaterThan(heading.right);
  },
};

export const StackedWhenNarrow: Story = {
  render: (args) => (
    <div style={{ width: 320 }}>
      <StoreSettings {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { heading, field } = sides(canvasElement);
    // 좁은 자리(창 크기가 아니라 섹션 폭)에서는 제목 아래로
    await expect(field.top).toBeGreaterThan(heading.bottom);
  },
};
