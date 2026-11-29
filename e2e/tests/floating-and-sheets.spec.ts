import { expect, modal, test } from "./fixtures.ts";

// 갤러리 모달 안에서 — 데모의 키가 모달로 새지 않고, 모달의 포커스 가두기와도 부딪히지 않는지
const stage = (page: import("@playwright/test").Page) => modal(page).locator("[data-demo-stage]");

/** 움직임이 멈춘 뒤의 위쪽 좌표 — 두 번 연달아 잰 값이 같을 때까지 */
async function settledTop(locator: import("@playwright/test").Locator) {
  let previous = Number.NaN;
  await expect
    .poll(async () => {
      const top = (await locator.boundingBox())!.y;
      const still = Math.abs(top - previous) < 0.5;
      previous = top;
      return still;
    })
    .toBe(true);
  return previous;
}

test.describe("new interactions inside the gallery modal", () => {
  test("tabs: arrows select tabs without moving the gallery to another interaction", async ({
    page,
  }) => {
    await page.goto("/?interaction=tabs");
    const tabs = stage(page).getByRole("tab");
    await stage(page).getByRole("tab", { name: "Overview" }).click();
    await page.keyboard.press("ArrowRight");
    await expect(stage(page).getByRole("tab", { name: "Keyboard" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(stage(page).getByRole("tab", { name: "Keyboard" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(tabs.filter({ hasText: "Motion" })).toHaveAttribute("aria-selected", "true");
    await expect(page).toHaveURL(/interaction=tabs/);
  });

  test("carousel: buttons and arrow keys move one slide and stay inside the demo", async ({
    page,
  }) => {
    await page.goto("/?interaction=carousel");
    const live = stage(page).locator("[aria-live=polite]");
    await stage(page).getByRole("button", { name: "Next slide" }).click();
    await expect(live).toHaveText("2 of 5");
    await stage(page).getByRole("list").focus();
    await page.keyboard.press("ArrowRight");
    await expect(live).toHaveText("3 of 5");
    await page.keyboard.press("ArrowLeft");
    await expect(live).toHaveText("2 of 5");
    await expect(page).toHaveURL(/interaction=carousel/);
  });

  test("tooltip: shows on focus, describes its button, and Esc hides only the tooltip", async ({
    page,
  }) => {
    await page.goto("/?interaction=tooltip");
    const bold = stage(page).getByRole("button", { name: "Bold" });
    await bold.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Bold (⌘B)");
    await expect(bold).toHaveAccessibleDescription("Bold (⌘B)");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(page).toHaveURL(/interaction=tooltip/);
    await expect(bold).toBeFocused();
  });

  test("popover: focus moves in, Esc closes it and returns focus, the modal stays", async ({
    page,
  }) => {
    await page.goto("/?interaction=popover");
    const share = stage(page).getByRole("button", { name: "Share" });
    await share.click();
    await expect(page.getByRole("checkbox", { name: "Ada" })).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[aria-label='Share with']")).toHaveCount(0);
    await expect(share).toBeFocused();
    await expect(page).toHaveURL(/interaction=popover/);
    await expect(stage(page).getByText("Shared with Ada")).toBeVisible();
  });

  test("bottom sheet: opens with focus, resizes with ↑, Esc closes only the sheet", async ({
    page,
  }) => {
    await page.goto("/?interaction=bottom-sheet");
    const open = stage(page).getByRole("button", { name: "Show stops" });
    await open.click();
    const sheet = page.getByRole("dialog", { name: "Stops on this route" });
    await expect(sheet).toBeFocused();
    const low = await settledTop(sheet);
    await page.getByRole("button", { name: "Resize sheet" }).focus();
    await page.keyboard.press("ArrowUp");
    await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(low - 40);
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(open).toBeFocused();
    await expect(page).toHaveURL(/interaction=bottom-sheet/);
  });

  test("bottom sheet: a short drag settles back, a fast drag down closes", async ({ page }) => {
    await page.goto("/?interaction=bottom-sheet");
    await stage(page).getByRole("button", { name: "Show stops" }).click();
    const sheet = page.getByRole("dialog", { name: "Stops on this route" });
    await expect(sheet).toBeFocused();
    const rest = await settledTop(sheet);
    const handle = (await page.getByRole("button", { name: "Resize sheet" }).boundingBox())!;
    const x = handle.x + handle.width / 2;
    const y = handle.y + handle.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) {
      await page.mouse.move(x, y + i * 4);
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(120);
    await page.mouse.up();
    await expect.poll(async () => Math.abs((await sheet.boundingBox())!.y - rest)).toBeLessThan(2);

    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++) await page.mouse.move(x, y + i * 40);
    await page.mouse.up();
    await expect(sheet).toHaveCount(0);
  });
});
