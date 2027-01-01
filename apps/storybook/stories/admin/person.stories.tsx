import { Person, initials } from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";

const meta = {
  title: "Admin/Person",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

export const NameDetailAndInitials: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <Person name="Grace Kim" description="grace@larkspur.example" />
      <Person name="Linus" description="Support" size={40} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 이름과 보조 정보는 글자로 읽히고, 아바타(이니셜)는 숨긴다
    await expect(canvas.getByText("Grace Kim")).toBeVisible();
    await expect(canvas.getByText("grace@larkspur.example")).toBeVisible();
    const avatar = canvas.getByText("GK");
    await expect(avatar).toHaveAttribute("aria-hidden", "true");
    await expect(avatar.getBoundingClientRect().width).toBe(32);
    await expect(canvas.getByText("L").getBoundingClientRect().width).toBe(40);
  },
};

export const InitialsRules: StoryObj = {
  render: () => <p>initials</p>,
  play: async () => {
    await expect(initials("Grace Kim")).toBe("GK");
    await expect(initials("  ada   lovelace byron ")).toBe("AL");
    await expect(initials("Linus")).toBe("L");
    await expect(initials("김 지호")).toBe("김지");
    await expect(initials("")).toBe("");
  },
};

export const BrokenPhotoFallsBackToInitials: StoryObj = {
  render: () => <Person name="Ada Park" src="/does-not-exist.png" />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByText("AP")).toBeVisible());
    await expect(canvasElement.querySelector("img")).toBeNull();
  },
};

export const LongTextIsCut: StoryObj = {
  render: () => (
    <div style={{ width: 180 }}>
      <Person
        name="Bartholomew Montgomery-Fitzgerald"
        description="bartholomew.montgomery@larkspur.example"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const name = within(canvasElement).getByText("Bartholomew Montgomery-Fitzgerald");
    // 한 줄로 자르고, 전체는 title 에
    await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    await expect(name).toHaveAttribute("title", "Bartholomew Montgomery-Fitzgerald");
    const root = canvasElement.firstElementChild as HTMLElement;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
  },
};

export const DeprecatedDetailStillWorks: StoryObj = {
  // 옛 이름(detail) — 1.0 전까지 그대로 동작해야 한다
  render: () => <Person name="Grace Kim" detail="grace@larkspur.example" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("grace@larkspur.example")).toBeVisible();
  },
};
