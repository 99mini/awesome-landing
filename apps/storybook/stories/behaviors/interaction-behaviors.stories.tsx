import {
  BottomSheet,
  Carousel,
  Popover,
  Tabs,
  Tooltip,
  CountUp,
  MorphModal,
  PhotoViewer,
  SevenSegment,
  TextScramble,
} from "@99mini/interactions";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";

/** 렌더만으로는 알 수 없는 동작을 확인하는 스토리들 */
const meta = {
  title: "Interactions/Behaviors",
} satisfies Meta;

export default meta;

export const TextScrambleResolves: StoryObj = {
  render: () => <TextScramble text="DECODING" duration={0.4} />,
  play: async ({ canvasElement }) => {
    // 보이는(aria-hidden) 쪽이 글리프에서 원래 글자로 풀린다
    const shown = canvasElement.querySelector("[aria-hidden]")!;
    await waitFor(() => expect(shown).toHaveTextContent("DECODING"), { timeout: 3000 });
    // 스크린 리더는 처음부터 원래 글자를 읽는다
    await expect(
      within(canvasElement).getByText("DECODING", { selector: ":not([aria-hidden])" }),
    ).toBeInTheDocument();
  },
};

export const CountUpReachesTarget: StoryObj = {
  render: () => <CountUp to={12800} duration={0.4} locale="en-US" />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement).toHaveTextContent("12,800"), { timeout: 3000 });
  },
};

export const SevenSegmentLabelsItsValue: StoryObj = {
  render: () => <SevenSegment value="12:34" />,
  play: async ({ canvasElement }) => {
    const display = within(canvasElement).getByRole("img", { name: "12:34" });
    // 숫자 4개 × 세그먼트 7개
    await expect(display.querySelectorAll("polygon")).toHaveLength(28);
  },
};

export const MorphModalOpensAndRestoresFocus: StoryObj = {
  render: () => (
    <MorphModal label="Details" preview={<span>Open details</span>}>
      <p>Panel content</p>
    </MorphModal>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Open details" });
    await userEvent.click(trigger);
    await expect(canvas.getByRole("dialog", { name: "Details" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

const photos = ["Dawn", "Noon", "Night"].map((label) => ({
  id: label,
  label,
  aspect: 4 / 3,
  thumbnail: <span>Open {label}</span>,
  content: <div>{label} photo</div>,
}));

const reachedEnd = fn();

export const PhotoViewerMovesAndReturnsToTheShownPhoto: StoryObj = {
  render: () => <PhotoViewer items={photos} total={5} onReachEnd={reachedEnd} />,
  play: async ({ canvasElement }) => {
    reachedEnd.mockClear();
    const canvas = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Open Dawn" }));
    await expect(canvas.getByRole("dialog", { name: "Dawn" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus());
    await expect(canvas.getByText("1 of 5")).toBeInTheDocument();

    // 첫 장에서 더 앞으로는 가지 않는다
    const previous = canvas.getByRole("button", { name: "Previous photo" });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("dialog", { name: "Dawn" })).toBeVisible();

    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("dialog", { name: "Noon" })).toBeVisible();
    await expect(reachedEnd).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Next photo" }));
    await expect(canvas.getByRole("dialog", { name: "Night" })).toBeVisible();
    await waitFor(() => expect(reachedEnd).toHaveBeenCalledTimes(1));
    await expect(canvas.getByText("3 of 5")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
    // 처음 누른 칸이 아니라 마지막에 본 사진의 칸으로
    await waitFor(() => expect(canvas.getByRole("button", { name: "Open Night" })).toHaveFocus());
    await expect(canvasElement.ownerDocument.documentElement.style.overflow).toBe("");
  },
};

export const TabsFollowTheKeyboard: StoryObj = {
  render: () => (
    <Tabs
      label="Settings"
      items={[
        { id: "a", label: "Account", content: "Account panel" },
        { id: "b", label: "Billing", content: "Billing panel", disabled: true },
        { id: "c", label: "Alerts", content: "Alerts panel" },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const account = canvas.getByRole("tab", { name: "Account" });
    await userEvent.click(account);
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Account panel");
    // 꺼진 탭은 건너뛴다
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Alerts" })).toHaveFocus();
    await expect(canvas.getByRole("tab", { name: "Alerts" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Alerts panel");
    await userEvent.keyboard("{Home}");
    await expect(account).toHaveAttribute("aria-selected", "true");
    // 고른 탭만 Tab 순서에 있다
    await expect(canvas.getByRole("tab", { name: "Alerts" })).toHaveAttribute("tabindex", "-1");
  },
};

export const CarouselButtonsMoveOneSlide: StoryObj = {
  render: () => (
    <div style={{ width: 320 }}>
      <Carousel
        label="Photos"
        items={["One", "Two", "Three"].map((n) => ({
          id: n,
          content: <div style={{ height: 80 }}>{n}</div>,
        }))}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next slide" });
    await expect(canvas.getByRole("button", { name: "Previous slide" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(next);
    await waitFor(() => expect(canvas.getByText("2 of 3", { selector: "p" })).toBeInTheDocument());
    await userEvent.click(next);
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"));
    await expect(canvas.getByRole("region", { name: "Photos" })).toBeInTheDocument();
  },
};

export const TooltipDescribesOnFocusAndHidesOnEscape: StoryObj = {
  render: () => (
    <Tooltip content="Copy link">
      <button type="button">Share</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Share" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const tip = await canvas.findByRole("tooltip");
    await expect(tip).toHaveTextContent("Copy link");
    await expect(button).toHaveAccessibleDescription("Copy link");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
    await expect(button).toHaveFocus();
  },
};

export const PopoverTakesAndReturnsFocus: StoryObj = {
  render: () => (
    <Popover label="Options" trigger="Options">
      <button type="button">Rename</button>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Options" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Rename" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog", { name: "Options" })).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

function SheetHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open sheet
      </button>
      <BottomSheet open={open} onOpenChange={setOpen} label="Filters" snapPoints={[0.4, 0.9]}>
        <p>Sheet body</p>
      </BottomSheet>
    </>
  );
}

export const BottomSheetResizesWithKeysAndCloses: StoryObj = {
  render: () => <SheetHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const opener = canvas.getByRole("button", { name: "Open sheet" });
    await userEvent.click(opener);
    const sheet = await canvas.findByRole("dialog", { name: "Filters" });
    await waitFor(() => expect(sheet).toHaveFocus());
    const handle = canvas.getByRole("button", { name: "Resize sheet" });
    const low = sheet.getBoundingClientRect().top;
    handle.focus();
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(sheet.getBoundingClientRect().top).toBeLessThan(low - 20));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog", { name: "Filters" })).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
    await expect(canvasElement.ownerDocument.documentElement.style.overflow).toBe("");
  },
};
