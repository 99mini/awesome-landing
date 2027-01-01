import {
  Accordion,
  BottomSheet,
  SegmentedControl,
  ScrollProgress,
  Marquee,
  CommandPalette,
  CompareSlider,
  ToastStack,
  type Toast,
  Carousel,
  Popover,
  Tabs,
  Tooltip,
  CountUp,
  MorphModal,
  PhotoViewer,
  SevenSegment,
  SwipeCards,
  StickyStory,
  TextScramble,
  Select,
  Combobox,
  DateRangePicker,
} from "@99mini/interactions";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { LazyMotion, MotionConfig } from "motion/react";
import { useRef, useState } from "react";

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
    // 화면에 들어와야 센다 (IntersectionObserver) — CI 의 브라우저에서 들어온 신호가 늦게 오는 일이 있어
    // 확실히 화면 안에 두고, 넉넉히 기다린다
    canvasElement.scrollIntoView({ block: "center" });
    await waitFor(() => expect(canvasElement).toHaveTextContent("12,800"), { timeout: 10_000 });
  },
};

// Motion 기능 묶음이 오기 전에 값이 끝나도(테스트에서는 애니메이션이 즉시 끝난다) 목표 숫자를 보여 준다.
// 기능 묶음이 끝내 오지 않는 LazyMotion 으로 그 순간을 붙잡아 둔다
const neverLoads = () => new Promise<never>(() => {});

export const CountUpBeforeMotionFeatures: StoryObj = {
  render: () => (
    <LazyMotion features={neverLoads}>
      <CountUp to={12800} duration={0.4} locale="en-US" />
    </LazyMotion>
  ),
  play: async ({ canvasElement }) => {
    canvasElement.scrollIntoView({ block: "center" });
    await waitFor(() => expect(canvasElement).toHaveTextContent("12,800"), { timeout: 5000 });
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

function ControlledMorphModal({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Show details
      </button>
      <MorphModal
        label="Details"
        preview={<span>Open details</span>}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
      >
        <p>Panel content</p>
      </MorphModal>
    </>
  );
}

export const MorphModalFollowsAControlledOpen: StoryObj<{
  onOpenChange: (open: boolean) => void;
}> = {
  args: { onOpenChange: fn() },
  render: (args) => <ControlledMorphModal {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    // 카드가 아닌 바깥 버튼이 연다
    await userEvent.click(canvas.getByRole("button", { name: "Show details" }));
    await expect(canvas.getByRole("dialog", { name: "Details" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus());
    // Esc 는 바깥 상태에 닫으라고 알린다
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
  },
};

export const MorphModalStartsOpenWithDefaultOpen: StoryObj = {
  render: () => (
    <MorphModal label="Details" preview={<span>Open details</span>} defaultOpen contained>
      <p>Panel content</p>
    </MorphModal>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("dialog", { name: "Details" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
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

const SLIDES = ["One", "Two", "Three"].map((n) => ({
  id: n,
  content: <div style={{ height: 80 }}>{n}</div>,
}));

export const CarouselStartsAtDefaultValue: StoryObj = {
  render: () => (
    <div style={{ width: 320 }}>
      <Carousel label="Photos" items={SLIDES} defaultValue="Three" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 마지막 슬라이드에서 시작한다
    await waitFor(() => expect(canvas.getByText("3 of 3", { selector: "p" })).toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Next slide" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
};

function ControlledCarousel({ onValueChange }: { onValueChange: (value: string) => void }) {
  const [slide, setSlide] = useState("One");
  return (
    <div style={{ width: 320 }}>
      <output>{slide}</output>
      <button type="button" onClick={() => setSlide("Three")}>
        Jump to three
      </button>
      <Carousel
        label="Photos"
        items={SLIDES}
        value={slide}
        onValueChange={(next) => {
          setSlide(next);
          onValueChange(next);
        }}
      />
    </div>
  );
}

export const CarouselFollowsAControlledValue: StoryObj<{
  onValueChange: (value: string) => void;
}> = {
  args: { onValueChange: fn() },
  render: (args) => <ControlledCarousel {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // 바깥 값이 스크롤을 옮긴다
    await userEvent.click(canvas.getByRole("button", { name: "Jump to three" }));
    await waitFor(() => expect(canvas.getByText("3 of 3", { selector: "p" })).toBeInTheDocument());
    // 버튼으로 옮기면 바깥에 알린다
    await userEvent.click(canvas.getByRole("button", { name: "Previous slide" }));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("Two"));
    await expect(canvas.getByRole("status")).toHaveTextContent("Two");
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

export const PopoverStartsOpenWithDefaultOpen: StoryObj = {
  render: () => (
    <Popover label="Options" trigger="Options" defaultOpen>
      <button type="button">Rename</button>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Options" });
    // 처음부터 열려 있고, 그다음은 스스로 상태를 가진다 (uncontrolled)
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByRole("dialog", { name: "Options" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog", { name: "Options" })).toBeNull());
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const PopoverFadesOutBeforeLeaving: StoryObj = {
  render: () => (
    <Popover label="Options" trigger="Options">
      <button type="button">Rename</button>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Options" }));
    const panel = await body.findByRole("dialog", { name: "Options" });
    // 다 나타난 뒤에 닫는다 — 나타나자마자 닫으면 되돌릴 거리가 없어 바로 빠진다
    await waitFor(() => expect(getComputedStyle(panel).opacity).toBe("1"));
    await userEvent.keyboard("{Escape}");
    // 닫는 전환이 도는 동안은 그려 두고, 끝나면 뺀다
    await expect(panel).toHaveAttribute("data-state", "closed");
    await expect(panel).toBeInTheDocument();
    await waitFor(() => expect(panel).not.toBeInTheDocument());
  },
};

export const PopoverClosesAtOnceWithTheAppReducedMotionSetting: StoryObj = {
  render: () => (
    <MotionConfig reducedMotion="always">
      <Popover label="Options" trigger="Options">
        <button type="button">Rename</button>
      </Popover>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Options" }));
    const panel = await body.findByRole("dialog", { name: "Options" });
    // 전환 없이 바로 다 보이고, 닫으면 바로 빠진다
    await expect(getComputedStyle(panel).opacity).toBe("1");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(panel).not.toBeInTheDocument(), { timeout: 50 });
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

function ControlledSheet({ onSnapChange }: { onSnapChange: (snap: number) => void }) {
  const [open, setOpen] = useState(false);
  const [snap, setSnap] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open sheet
      </button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        label="Filters"
        snapPoints={[0.4, 0.9]}
        snap={snap}
        onSnapChange={(next) => {
          setSnap(next);
          onSnapChange(next);
        }}
      >
        <button type="button" onClick={() => setSnap(1)}>
          Expand
        </button>
      </BottomSheet>
    </>
  );
}

export const BottomSheetFollowsAControlledSnap: StoryObj<{
  onSnapChange: (snap: number) => void;
}> = {
  args: { onSnapChange: fn() },
  render: (args) => <ControlledSheet {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Open sheet" }));
    const sheet = await canvas.findByRole("dialog", { name: "Filters" });
    await waitFor(() => expect(sheet).toHaveFocus());
    const low = sheet.getBoundingClientRect().top;
    // 바깥 상태가 시트를 높인다
    await userEvent.click(canvas.getByRole("button", { name: "Expand" }));
    await waitFor(() => expect(sheet.getBoundingClientRect().top).toBeLessThan(low - 20));
    // 손잡이의 ↓ 는 바깥에 알린다
    canvas.getByRole("button", { name: "Resize sheet" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onSnapChange).toHaveBeenLastCalledWith(0);
  },
};

export const BottomSheetOpensAtDefaultSnap: StoryObj = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          label="Tall"
          snapPoints={[0.4, 0.9]}
          defaultSnap={1}
        >
          <p>Body</p>
        </BottomSheet>
        {/* 옛 이름(initialSnap) — 1.0 전까지 그대로 동작해야 한다 */}
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          label="Old"
          snapPoints={[0.4, 0.9]}
          initialSnap={1}
          contained
        >
          <p>Body</p>
        </BottomSheet>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const tall = await canvas.findByRole("dialog", { name: "Tall" });
    // 높은 자리(0.9)에서 열린다 — 화면 위쪽 절반보다 위
    await waitFor(() => expect(tall.getBoundingClientRect().top).toBeLessThan(innerHeight * 0.3));
    const old = await canvas.findByRole("dialog", { name: "Old" });
    const box = old.parentElement!.getBoundingClientRect();
    await waitFor(() =>
      expect(old.getBoundingClientRect().top).toBeLessThan(box.top + box.height * 0.3),
    );
  },
};

const PALETTE = [
  {
    id: "theme",
    label: "Change theme",
    children: [
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
    ],
  },
  { id: "save", label: "Save" },
  { id: "share", label: "Share" },
];
const ranCommand = fn();
const paletteOpenChange = fn();

function ControlledPalette() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Search from elsewhere
      </button>
      <CommandPalette
        commands={PALETTE}
        onRun={() => {}}
        hotkey={false}
        trigger="Commands"
        open={open}
        onOpenChange={(next) => {
          paletteOpenChange(next);
          setOpen(next);
        }}
      />
    </>
  );
}

export const CommandPaletteOpensFromCode: StoryObj = {
  render: () => <ControlledPalette />,
  play: async ({ canvasElement }) => {
    paletteOpenChange.mockClear();
    const canvas = within(canvasElement);
    // 다른 버튼에서 열어도 입력에 포커스, 빈 검색어부터
    await userEvent.click(canvas.getByRole("button", { name: "Search from elsewhere" }));
    const input = await canvas.findByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());
    await expect(input).toHaveValue("");
    // 명령을 실행해 닫으면 onOpenChange(false) 는 한 번만 (뒤따르는 blur 는 알리지 않는다)
    await userEvent.type(input, "Save{Enter}");
    await waitFor(() => expect(canvas.queryByRole("combobox")).toBeNull());
    await expect(paletteOpenChange.mock.calls.filter(([v]) => v === false)).toHaveLength(1);
    // 다시 열면 검색어가 비어 있다
    await userEvent.click(canvas.getByRole("button", { name: "Search from elsewhere" }));
    await expect(await canvas.findByRole("combobox")).toHaveValue("");
  },
};

export const CommandPaletteSubmenusAndRecent: StoryObj = {
  render: () => (
    <CommandPalette
      commands={PALETTE}
      recent={["share"]}
      onRun={ranCommand}
      hotkey={false}
      trigger="Open commands"
    />
  ),
  play: async ({ canvasElement }) => {
    ranCommand.mockClear();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open commands" }));
    // 최근 실행한 것이 맨 위 묶음에
    const recentGroup = await canvas.findByRole("group", { name: "Recent" });
    await expect(within(recentGroup).getByRole("option")).toHaveTextContent("Share");
    await expect(canvas.getAllByRole("option")[0]).toHaveTextContent("Share");
    // 하위 메뉴로 들어가면 닫히지 않고 그 항목들이 보인다
    await userEvent.click(canvas.getByRole("option", { name: /Change theme/ }));
    await expect(canvas.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Light",
      "Dark",
    ]);
    await expect(canvas.getByRole("combobox")).toHaveFocus();
    await expect(ranCommand).not.toHaveBeenCalled();
    // 빈 입력에서 Backspace 로 돌아온다
    await userEvent.keyboard("{Backspace}");
    await expect(canvas.getByRole("option", { name: /Change theme/ })).toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "Open commands" }));
    await userEvent.click(await canvas.findByRole("option", { name: /Change theme/ }));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(ranCommand).toHaveBeenLastCalledWith(expect.objectContaining({ id: "dark" }));
  },
};

function LoadingToast() {
  const [toasts, setToasts] = useState<Toast[]>([{ id: 1, title: "Uploading", status: "loading" }]);
  return (
    <>
      <button
        type="button"
        onClick={() =>
          setToasts((all) => all.map((t) => ({ ...t, title: "Uploaded", status: "success" })))
        }
      >
        Finish
      </button>
      <ToastStack
        toasts={toasts}
        duration={0.3}
        onDismiss={(id) => setToasts((all) => all.filter((t) => t.id !== id))}
      />
    </>
  );
}

export const ToastWaitsWhileLoadingThenCountsDown: StoryObj = {
  render: () => <LoadingToast />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toast = canvas.getByText("Uploading").closest("li")!;
    await expect(toast).toHaveAttribute("aria-busy", "true");
    // 진행 중에는 시간이 지나도 사라지지 않는다
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect(canvas.getByText("Uploading")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
    await expect(canvas.getByText("Uploaded").closest("li")).toHaveAttribute(
      "data-status",
      "success",
    );
    await waitFor(() => expect(canvas.queryByText("Uploaded")).toBeNull(), { timeout: 3000 });
  },
};

export const PhotoViewerOpensDefaultActiveId: StoryObj = {
  render: () => <PhotoViewer items={photos} defaultActiveId="Night" contained />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    // 그려진 뒤 한 번 열리고, 그다음은 스스로 상태를 가진다
    await expect(await canvas.findByRole("dialog", { name: "Night" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
  },
};

export const PhotoViewerDeprecatedOnActiveChangeStillWorks: StoryObj<{
  onActiveChange: (id: string | null) => void;
}> = {
  args: { onActiveChange: fn() },
  // 옛 이름(onActiveChange) — 1.0 전까지 그대로 동작해야 한다
  render: (args) => <PhotoViewer items={photos} onActiveChange={args.onActiveChange} contained />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open Dawn" }));
    await expect(args.onActiveChange).toHaveBeenLastCalledWith("Dawn");
  },
};

function ControlledViewer() {
  const [active, setActive] = useState<string | null>("Noon");
  return (
    <>
      <p>open: {active ?? "none"}</p>
      <button type="button" onClick={() => setActive("Night")}>
        Show night
      </button>
      <PhotoViewer items={photos} activeId={active} onActiveIdChange={setActive} />
    </>
  );
}

export const PhotoViewerFollowsActiveIdAndZooms: StoryObj = {
  render: () => <ControlledViewer />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    // 처음부터 열려 있다 (주소에서 연 것처럼)
    await expect(await canvas.findByRole("dialog", { name: "Noon" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus());
    const zoom = canvas.getByRole("button", { name: "Zoom in" });
    await userEvent.click(zoom);
    await expect(canvas.getByRole("button", { name: "Zoom out" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.keyboard("0");
    await expect(canvas.getByRole("button", { name: "Zoom in" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByText("open: Night")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByText("open: none")).toBeInTheDocument(), {
      timeout: 3000,
    });
  },
};

export const SegmentedControlIsARadioGroup: StoryObj = {
  render: () => (
    <form aria-label="Filters">
      <SegmentedControl
        label="Range"
        name="range"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week", disabled: true },
          { value: "month", label: "Month" },
        ]}
      />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Range" });
    const day = within(group).getByRole("radio", { name: "Day" });
    await expect(day).toBeChecked();
    await userEvent.click(day);
    // 화살표는 브라우저 라디오 그룹 동작 그대로 — 꺼진 칸은 건너뛴다
    await userEvent.keyboard("{ArrowRight}");
    const month = within(group).getByRole("radio", { name: "Month" });
    await expect(month).toBeChecked();
    await expect(month).toHaveFocus();
    await expect(month.closest("label")).toHaveAttribute("data-checked");
    // 폼에 이름으로 실린다
    const form = canvasElement.querySelector("form")!;
    await expect(new FormData(form).get("range")).toBe("month");
  },
};

function ScrollBox() {
  const box = useRef<HTMLElement>(null);
  return (
    <section
      ref={box}
      aria-label="Box"
      style={{ height: 120, overflowY: "auto" }}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
    >
      <ScrollProgress container={box} label="Reading progress" smooth={false} />
      <div style={{ height: 600 }} />
    </section>
  );
}

export const ScrollProgressReportsHowFarYouAre: StoryObj = {
  render: () => <ScrollBox />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Reading progress" });
    await expect(bar).toHaveValue(0);
    const box = canvas.getByRole("region", { name: "Box" });
    box.scrollTop = box.scrollHeight;
    await waitFor(() => expect(bar).toHaveValue(100));
  },
};

export const MarqueePausesWithItsButtonAndFocus: StoryObj = {
  render: () => (
    <Marquee control duration={4}>
      <a href="#one">One</a>
      <span>Two</span>
    </Marquee>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector<HTMLElement>("[aria-hidden]")!.parentElement!;
    const state = () => getComputedStyle(track).animationPlayState;
    await expect(state()).toBe("running");
    await userEvent.click(canvas.getByRole("button", { name: "Pause scrolling" }));
    await expect(state()).toBe("paused");
    await userEvent.click(canvas.getByRole("button", { name: "Resume scrolling" }));
    await expect(state()).toBe("running");
    // 안의 링크에 포커스가 가도 멈춘다 (키보드로 읽는 동안)
    canvas.getAllByRole("link", { name: "One" })[0]!.focus();
    await expect(state()).toBe("paused");
  },
};

export const MarqueeStartsPausedWithDefaultPaused: StoryObj = {
  render: () => (
    <Marquee control defaultPaused duration={4}>
      <span>One</span>
      <span>Two</span>
    </Marquee>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector<HTMLElement>("[aria-hidden]")!.parentElement!;
    const state = () => getComputedStyle(track).animationPlayState;
    // 멈춘 채 시작하고, 버튼이 다시 흐르게 한다
    await expect(state()).toBe("paused");
    await userEvent.click(canvas.getByRole("button", { name: "Resume scrolling" }));
    await expect(state()).toBe("running");
  },
};

export const SelectIsReachableAndSubmitsItsValue: StoryObj = {
  render: () => (
    <form aria-label="Filters">
      <button type="button">Before</button>
      <Select.Root label="Status" name="status">
        <Select.Option value="draft" disabled>
          Draft
        </Select.Option>
        <Select.Option value="active">Active</Select.Option>
        <Select.Option value="paused">Paused</Select.Option>
      </Select.Root>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector("form")!;
    await expect(new FormData(form).get("status")).toBe("");
    // 아직 고르지 않았어도 Tab 으로 들어온다 — 꺼진 옵션은 건너뛰고 첫 켜진 옵션으로
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(canvas.getByRole("option", { name: "Active" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByRole("option", { name: "Paused" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(new FormData(form).get("status")).toBe("paused");
  },
};

export const SelectDisabledTurnsEverythingOff: StoryObj = {
  render: () => (
    <form aria-label="Filters">
      <Select.Root label="Status" name="status" defaultValue="active" disabled>
        <Select.Option value="active">Active</Select.Option>
        <Select.Option value="paused">Paused</Select.Option>
      </Select.Root>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const options = canvas.getAllByRole<HTMLButtonElement>("option");
    await expect(options.every((option) => option.disabled)).toBe(true);
    // 꺼진 필드는 폼에 실리지 않는다 (네이티브 필드와 같다)
    await expect(new FormData(canvasElement.querySelector("form")!).has("status")).toBe(false);
  },
};

export const ComboboxSubmitsEveryChosenValue: StoryObj = {
  render: () => (
    <form
      aria-label="Filters"
      onSubmit={(event) => {
        event.preventDefault();
        throw new Error("Enter submitted the form");
      }}
    >
      <Combobox.Root label="People" name="people" multiple defaultValue={["ada"]}>
        <Combobox.Values />
        <Combobox.Input placeholder="Search" />
        <Combobox.Content>
          <Combobox.Option value="ada" label="Ada Lovelace" />
          <Combobox.Option value="grace" label="Grace Hopper" />
        </Combobox.Content>
      </Combobox.Root>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector("form")!;
    const input = canvas.getByRole("combobox", { name: "People" });
    await expect(canvas.getByRole("group", { name: "People" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("option", { name: "Grace Hopper" }));
    await expect(new FormData(form).getAll("people")).toEqual(["ada", "grace"]);
    // 키보드로 고른다 — 포커스는 입력창에 남고, 폼 안이어도 Enter 가 제출하지 않는다
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(input).toHaveFocus();
    await expect(new FormData(form).getAll("people")).toEqual(["ada"]);
    // 고른 값 목록에서 지우면 폼에서도 빠진다
    const values = canvas.getByRole("group", { name: "Selected values" });
    await userEvent.click(within(values).getByRole("button", { name: /ada/ }));
    await expect(new FormData(form).getAll("people")).toEqual([]);
  },
};

export const DateRangePickerFieldsHaveFormNames: StoryObj = {
  render: () => (
    <form aria-label="Filters">
      <DateRangePicker.Root defaultValue={{ start: "2026-01-01", end: "2026-01-31" }}>
        <DateRangePicker.Fields startName="from" endName="to" />
      </DateRangePicker.Root>
      <DateRangePicker.Root disabled defaultValue={{ start: "2026-02-01" }}>
        <DateRangePicker.Fields startName="off" />
        <DateRangePicker.Presets presets={[{ id: "none", label: "Clear", range: {} }]} />
      </DateRangePicker.Root>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const data = new FormData(canvasElement.querySelector("form")!);
    await expect(data.get("from")).toBe("2026-01-01");
    await expect(data.get("to")).toBe("2026-01-31");
    await expect(data.has("off")).toBe(false);
    await expect(canvas.getByRole("button", { name: "Clear" })).toBeDisabled();
  },
};

export const DateRangePickerTextComesFromLabels: StoryObj = {
  render: () => (
    <>
      <DateRangePicker.Root>
        <DateRangePicker.Fields labels={{ start: "Von", end: "Bis" }} />
        <DateRangePicker.Summary labels={{ empty: "Jederzeit" }} />
      </DateRangePicker.Root>
      {/* 옛 이름(startLabel·endLabel·emptyLabel) — 1.0 전까지 그대로 동작해야 한다 */}
      <DateRangePicker.Root>
        <DateRangePicker.Fields startLabel="From" endLabel="Until" />
        <DateRangePicker.Summary emptyLabel="Whenever" />
      </DateRangePicker.Root>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Von")).toBeInTheDocument();
    await expect(canvas.getByLabelText("Bis")).toBeInTheDocument();
    await expect(canvas.getByText("Jederzeit")).toBeInTheDocument();
    await expect(canvas.getByLabelText("From")).toBeInTheDocument();
    await expect(canvas.getByLabelText("Until")).toBeInTheDocument();
    await expect(canvas.getByText("Whenever")).toBeInTheDocument();
  },
};

export const MarqueeFollowsTheAppReducedMotionSetting: StoryObj = {
  render: () => (
    // 게임·앱 안의 "동작 줄이기" 설정 — OS 설정과 상관없이 멈춘다
    <MotionConfig reducedMotion="always">
      <Marquee control duration={4}>
        <span>One</span>
        <span>Two</span>
      </Marquee>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector<HTMLElement>("[aria-hidden]")!.parentElement!;
    await expect(getComputedStyle(track).animationName).toBe("none");
    // 처음부터 멈춰 있으니 멈춤 버튼도 없다
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

// 한글 초성: 가(0xAC00)부터 588자마다 초성이 바뀐다
const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const choseong = (text: string) =>
  Array.from(text, (char) => {
    const code = char.charCodeAt(0) - 0xac00;
    return code >= 0 && code < 11172 ? CHOSEONG[Math.floor(code / 588)] : char;
  }).join("");

export const ComboboxKeepsTypingWhileArrowsMove: StoryObj = {
  render: () => (
    <Combobox.Root
      label="Column"
      // 초성으로도 찾는다 (사용하는 쪽이 고르는 검색 방식)
      filter={(option, query) =>
        option.label.includes(query) || choseong(option.label).includes(query)
      }
    >
      <p>
        Chosen: <Combobox.Value placeholder="none" />
      </p>
      <Combobox.Input />
      <Combobox.Content>
        <Combobox.Group label="Orders">
          <Combobox.Option value="seller" label="판매자" />
          <Combobox.Option value="buyer" label="구매자" />
        </Combobox.Group>
        <Combobox.Group label="Items">
          <Combobox.Option value="price" label="가격" />
          <Combobox.Option value="stock" label="재고" disabled />
        </Combobox.Group>
      </Combobox.Content>
    </Combobox.Root>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Column" });
    const option = (name: string) => canvas.getByRole("option", { name });
    const activeIs = (name: string) =>
      expect(input).toHaveAttribute("aria-activedescendant", option(name).id);

    await expect(canvasElement.querySelector("p")).toHaveTextContent("Chosen: none");
    await userEvent.click(input);
    await expect(input).not.toHaveAttribute("aria-activedescendant");
    // ↓·↑ 는 가리키는 옵션만 옮기고, 꺼진 옵션은 건너뛰며 끝에서 돈다
    await userEvent.keyboard("{ArrowDown}");
    await activeIs("판매자");
    await userEvent.keyboard("{End}");
    await activeIs("가격");
    await userEvent.keyboard("{ArrowDown}");
    await activeIs("판매자");
    await userEvent.keyboard("{ArrowUp}{Home}");
    await activeIs("판매자");
    // 그 사이에도 계속 칠 수 있다 — 처음 맞는 옵션을 가리킨다
    await userEvent.keyboard("ㅍㅁ");
    await expect(input).toHaveValue("ㅍㅁ");
    await activeIs("판매자");
    await expect(canvas.queryByRole("option", { name: "구매자" })).not.toBeInTheDocument();
    // 맞는 옵션이 없는 묶음은 제목까지 숨는다
    await expect(canvas.queryByRole("group", { name: "Items" })).not.toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    await expect(option("판매자")).toHaveAttribute("aria-selected", "true");
    await expect(canvasElement.querySelector("p")).toHaveTextContent("Chosen: seller");
    // Esc 는 검색어를 지운다
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("");
    await expect(input).not.toHaveAttribute("aria-activedescendant");
    await expect(canvas.getByRole("group", { name: "Items" })).toBeInTheDocument();
  },
};

export const ComboboxInPopoverClearsBeforeClosing: StoryObj = {
  render: () => (
    <Popover trigger="Columns" label="Columns">
      <Combobox.Root label="Column">
        <Combobox.Input />
        <Combobox.Content>
          <Combobox.Option value="a" label="Alpha" />
        </Combobox.Content>
      </Combobox.Root>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Columns" });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const input = await body.findByRole("combobox", { name: "Column" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.keyboard("al{Escape}");
    // 첫 Esc 는 검색어만, 다음 Esc 가 닫는다
    await expect(input).toHaveValue("");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  },
};

export const SelectGroupsMoveAsOneList: StoryObj = {
  render: () => (
    <Select.Root label="Status" defaultValue="active">
      <Select.Group label="Open">
        <Select.Option value="active">Active</Select.Option>
      </Select.Group>
      <Select.Group label="Closed">
        <Select.Option value="archived">Archived</Select.Option>
      </Select.Group>
    </Select.Root>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Closed" })).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("option", { name: "Archived" })).toHaveFocus();
  },
};

const FAQ = [
  { id: "ship", title: "Shipping", content: <p>Ships in two days.</p> },
  { id: "return", title: "Returns", content: <p>Free returns for 30 days.</p> },
];

export const AccordionStartsWithDefaultValue: StoryObj = {
  render: () => <Accordion items={FAQ} defaultValue={["return"]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const returns = canvas.getByRole("button", { name: "Returns" });
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Free returns for 30 days.")).toBeVisible();
    // 한 번에 하나 — 다른 항목을 열면 닫힌다
    await userEvent.click(canvas.getByRole("button", { name: "Shipping" }));
    await expect(returns).toHaveAttribute("aria-expanded", "false");
  },
};

export const AccordionHeadingLevelFollowsThePage: StoryObj = {
  render: () => (
    <>
      <h2>Help</h2>
      <Accordion items={FAQ} headingLevel={3} />
      <h3>Orders</h3>
      <Accordion items={FAQ.map((item) => ({ ...item, id: `o-${item.id}` }))} headingLevel={4} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 제목 안의 버튼이 이름을 준다 — 수준만 바뀐다
    await expect(canvas.getAllByRole("heading", { level: 3, name: "Shipping" })).toHaveLength(1);
    await expect(canvas.getAllByRole("heading", { level: 4, name: "Shipping" })).toHaveLength(1);
  },
};

function ControlledFaq({ onValueChange }: { onValueChange: (value: string[]) => void }) {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <>
      <button type="button" onClick={() => setOpen(["ship", "return"])}>
        Expand all
      </button>
      <Accordion
        items={FAQ}
        multiple
        value={open}
        onValueChange={(next) => {
          setOpen(next);
          onValueChange(next);
        }}
      />
    </>
  );
}

export const AccordionFollowsAControlledValue: StoryObj<{
  onValueChange: (value: string[]) => void;
}> = {
  args: { onValueChange: fn() },
  render: (args) => <ControlledFaq {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // 바깥 상태로 모두 연다
    await userEvent.click(canvas.getByRole("button", { name: "Expand all" }));
    await expect(canvas.getByRole("button", { name: "Shipping" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(canvas.getByRole("button", { name: "Returns" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Shipping" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["return"]);
  },
};

function Deck({ onSwipe }: { onSwipe: (card: string, direction: string) => void }) {
  const [cards, setCards] = useState(["Ada", "Grace", "Linus"]);
  return (
    <>
      <button type="button">Before</button>
      <SwipeCards
        cards={cards}
        getKey={(card) => card}
        // 카드는 실제처럼 불투명한 배경을 가진다 — 뒤 카드의 흐린 글자가 비치지 않게
        renderCard={(card) => (
          <p style={{ margin: 0, padding: 24, background: "Canvas", color: "CanvasText" }}>
            {card}
          </p>
        )}
        onSwipe={(card, direction) => {
          setCards((all) => all.filter((c) => c !== card));
          onSwipe(card, direction);
        }}
      />
    </>
  );
}

export const SwipeCardsThrowWithTheArrowKeys: StoryObj<{
  onSwipe: (card: string, direction: string) => void;
}> = {
  args: { onSwipe: fn() },
  render: (args) => <Deck {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    // 맨 위 카드만 Tab 으로 닿고, 키 안내를 함께 읽는다
    await userEvent.tab();
    const top = canvas.getByText("Ada").parentElement!;
    await expect(top).toHaveFocus();
    await expect(top).toHaveAccessibleDescription("Left and right arrow keys throw the card");
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onSwipe).toHaveBeenLastCalledWith("Ada", "right");
    // 포커스는 다음 맨 위 카드로
    await waitFor(() => expect(canvas.getByText("Grace").parentElement).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onSwipe).toHaveBeenLastCalledWith("Grace", "left");
  },
};

function ControlledCompare({ onValueChange }: { onValueChange: (value: number) => void }) {
  const [at, setAt] = useState(30);
  return (
    <div style={{ width: 320 }}>
      <output>{at}</output>
      <button type="button" onClick={() => setAt(80)}>
        Show more before
      </button>
      <CompareSlider
        before={<div style={{ height: 80 }}>Before</div>}
        after={<div style={{ height: 80 }}>After</div>}
        value={at}
        onValueChange={(next) => {
          setAt(next);
          onValueChange(next);
        }}
      />
    </div>
  );
}

export const CompareSliderFollowsAControlledValue: StoryObj<{
  onValueChange: (value: number) => void;
}> = {
  args: { onValueChange: fn() },
  render: (args) => <ControlledCompare {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("slider", { name: "Divider position" });
    await expect(handle).toHaveAttribute("aria-valuenow", "30");
    await userEvent.click(canvas.getByRole("button", { name: "Show more before" }));
    await expect(handle).toHaveAttribute("aria-valuenow", "80");
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(75);
    await expect(canvas.getByRole("status")).toHaveTextContent("75");
  },
};

export const CompareSliderStartsAtDefaultValue: StoryObj = {
  render: () => (
    <div style={{ width: 320 }}>
      <CompareSlider
        label="New"
        before={<div>Before</div>}
        after={<div>After</div>}
        defaultValue={20}
      />
      {/* 옛 이름(initial) — 1.0 전까지 그대로 동작해야 한다 */}
      <CompareSlider label="Old" before={<div>Before</div>} after={<div>After</div>} initial={70} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("slider", { name: "New" })).toHaveAttribute(
      "aria-valuenow",
      "20",
    );
    await expect(canvas.getByRole("slider", { name: "Old" })).toHaveAttribute(
      "aria-valuenow",
      "70",
    );
  },
};

function Story({ onStepChange }: { onStepChange: (step: number) => void }) {
  const box = useRef<HTMLElement>(null);
  return (
    // 스크롤 상자는 키보드로도 닿아야 한다 (axe scrollable-region-focusable)
    <section
      ref={box}
      data-testid="scroller"
      aria-label="Story"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      style={{ height: 300, overflowY: "auto" }}
    >
      <StickyStory
        container={box}
        steps={["Plan", "Build", "Ship"].map((step) => (
          <p key={step} style={{ height: 300, margin: 0 }}>
            {step}
          </p>
        ))}
        renderVisual={(active) => <p>Step {active + 1}</p>}
        onStepChange={onStepChange}
      />
    </section>
  );
}

export const StickyStoryReportsTheStep: StoryObj<{ onStepChange: (step: number) => void }> = {
  args: { onStepChange: fn() },
  render: (args) => <Story {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const scroller = canvas.getByTestId("scroller");
    // 마지막 단계까지 스크롤하면 바뀐 단계를 알린다
    scroller.scrollTo({ top: scroller.scrollHeight });
    await waitFor(() => expect(args.onStepChange).toHaveBeenLastCalledWith(2));
    await expect(canvas.getByText("Step 3")).toBeInTheDocument();
    // 처음 단계(0)에서는 알리지 않는다 — 바뀔 때만
    await expect(args.onStepChange).not.toHaveBeenCalledWith(0);
  },
};

export const SelectJumpsToTypedLetters: StoryObj = {
  render: () => (
    <Select.Root label="Fruit">
      <Select.Option value="apple">Apple</Select.Option>
      <Select.Option value="banana">Banana</Select.Option>
      <Select.Option value="blueberry">Blueberry</Select.Option>
      <Select.Option value="cherry">Cherry</Select.Option>
    </Select.Root>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const option = (name: string) => canvas.getByRole("option", { name });
    option("Apple").focus();
    // 한 글자: 그 글자로 시작하는 다음 옵션, 거듭 치면 돌아간다
    await userEvent.keyboard("b");
    await expect(option("Banana")).toHaveFocus();
    await userEvent.keyboard("b");
    await expect(option("Blueberry")).toHaveFocus();
    await userEvent.keyboard("b");
    await expect(option("Banana")).toHaveFocus();
    // 이어 친 글자는 합쳐서 찾는다
    await new Promise((done) => setTimeout(done, 600));
    await userEvent.keyboard("blu");
    await expect(option("Blueberry")).toHaveFocus();
    // 포커스만 옮기고 고르지는 않는다
    await expect(option("Blueberry")).toHaveAttribute("aria-selected", "false");
  },
};
