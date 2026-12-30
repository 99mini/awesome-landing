import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/**
 * 관리자 데모 (apps/admin-demo) — @99mini/admin-ui 부품을 한 화면에 엮은 앱이 실제 빌드로 동작하는지.
 * 부품 하나하나의 동작은 Storybook(stories/admin)이 본다. 여기서는 부품 사이의 연결만.
 */

const heading = (page: import("@playwright/test").Page) => page.getByRole("heading", { level: 1 });

test("overview shows numbers computed from the orders", async ({ page }) => {
  await page.goto(URLS.admin);
  await expect(heading(page)).toHaveText("Overview");
  await expect(page.getByRole("region", { name: "Orders per day" })).toBeVisible();
  // 도넛 가운데의 전체 수는 표에 든 행 수와 같다
  const total = await page
    .getByRole("region", { name: "Orders by status" })
    .locator("strong")
    .innerText();
  await page.getByRole("link", { name: "All orders" }).click();
  await expect(heading(page)).toHaveText("Orders");
  await expect(page.getByText(new RegExp(`of ${total} orders$`))).toBeVisible();
});

test("bulk action updates the orders, the count and the nav badge", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const count = page.locator("output").filter({ hasText: / of \d+ orders$/ });
  // 처음에는 대기 중인 주문만 보인다
  const before = Number((await count.innerText()).split(" ")[0]);
  const badge = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: /Orders/ });
  await expect(badge).toContainText(String(before));

  const table = page.getByRole("table", { name: "Orders" });
  const boxes = table.getByRole("checkbox");
  await boxes.nth(1).check();
  await boxes.nth(2).check();
  await page.getByRole("button", { name: "Mark as paid" }).click();

  await expect(page.getByText("2 orders marked as paid.")).toBeVisible();
  await expect(count).toHaveText(new RegExp(`^${before - 2} of`));
  await expect(badge).toContainText(String(before - 2));
});

test("command menu moves between screens and the address keeps the screen", async ({ page }) => {
  await page.goto(URLS.admin);
  await page.getByRole("button", { name: /^Search/ }).click();
  await page.keyboard.type("calendar");
  await page.keyboard.press("Enter");
  await expect(heading(page)).toHaveText("Calendar");
  await expect(page).toHaveURL(/#calendar$/);
  await page.reload();
  await expect(heading(page)).toHaveText("Calendar");
});

test("choosing a day lists what happens on it", async ({ page }) => {
  await page.goto(`${URLS.admin}/#calendar`);
  await page.getByRole("button", { name: /^Friday, December 25, 2026/ }).click();
  const panel = page.getByRole("region", { name: "Friday, December 25" });
  await expect(panel).toContainText("Payout");
  await expect(panel).toContainText("Warehouse closed");
});

test("approval steps open with the keyboard", async ({ page }) => {
  await page.goto(`${URLS.admin}/#approvals`);
  const step = (name: RegExp) => page.getByRole("button", { name });
  await step(/^Finance review/).focus();
  await page.keyboard.press("ArrowDown");
  await expect(step(/^Legal review/)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: "Legal review" })).toBeVisible();
  await expect(page.getByText("legal reviews the contract")).toBeVisible();
});

test("on a phone the menu opens the navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(URLS.admin);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Approvals" }).click();
  await expect(heading(page)).toHaveText("Approvals");
  await expect(page.getByRole("link", { name: "Approvals" })).toBeHidden();
});

test("an order opens in a drawer and can be updated there", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  // 첫 행의 주문 번호 칸이 여는 버튼 (머리 줄의 정렬 버튼이 아니라)
  const opener = table.getByRole("row").nth(1).getByRole("button", { name: /^ORD-/ });
  const id = await opener.innerText();
  await opener.click();

  const drawer = page.getByRole("dialog", { name: id });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByText("Pending")).toBeVisible();
  await drawer.getByRole("button", { name: "Mark as paid" }).click();
  // 패널 안의 상태와 버튼이 바로 바뀐다
  await expect(drawer.getByText("Paid", { exact: true })).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Mark as paid" })).toBeDisabled();
  await expect(page.getByText("1 order marked as paid.")).toBeAttached();

  // Esc 로 닫는다 (그 주문은 대기 목록에서 빠져 연 버튼은 이제 없다)
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("a row's action menu runs an action without opening the row", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  const trigger = table.getByRole("button", { name: /^Actions for / }).first();
  const id = (await trigger.getAttribute("aria-label"))?.replace("Actions for ", "") ?? "";
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu", { name: `Actions for ${id}` });
  await expect(menu.getByRole("menuitem", { name: "View details" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText("1 order marked as paid.")).toBeVisible();
  // 메뉴 버튼을 누른 것은 행 열기가 아니다
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("changes show up first in the recent activity", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  await table.getByRole("checkbox").nth(1).check();
  await table.getByRole("checkbox").nth(2).check();
  await page.getByRole("button", { name: "Mark as paid" }).click();

  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Overview" })
    .click();
  const panel = page.getByRole("region", { name: "Recent activity" });
  // 오늘 묶음의 첫 줄
  await expect(panel.getByRole("heading", { level: 3 }).first()).toHaveText("Today");
  await expect(panel.getByRole("listitem").first()).toContainText("You marked 2 orders as paid");
  await expect(panel.locator("time").first()).toHaveAttribute(
    "datetime",
    "2026-12-28T18:01:00.000Z",
  );
  // 더 보기
  const before = await panel.getByRole("listitem").count();
  await panel.getByRole("button", { name: "Show more" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(before + 6);
});

test("the calendar switches to a week with timed events in order", async ({ page }) => {
  await page.goto(`${URLS.admin}/#calendar`);
  await page.getByRole("group", { name: "View" }).getByRole("button", { name: "Week" }).click();
  // 처음 고른 날(12월 17일)이 든 주
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("Dec 13 – 19, 2026");
  const cell = page.locator('[data-date="2026-12-17"]').locator("xpath=ancestor::td");
  await expect(cell.getByRole("listitem")).toHaveText([
    "09:30Team standup",
    "14:00Supplier review",
  ]);
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("Dec 20 – 26, 2026");
});

test("rows per page changes how many orders a page shows", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("Showing 1 to 12 of 139")).toBeVisible();
  await page.getByRole("combobox", { name: "Rows per page" }).selectOption("48");
  await expect(page.getByText("Showing 1 to 48 of 139")).toBeVisible();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("export downloads the filtered orders with the shown columns", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const count = page.locator("output").filter({ hasText: / of \d+ orders$/ });
  const shown = Number((await count.innerText()).split(" ")[0]);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("orders.csv");
  const text = (await import("node:fs")).readFileSync((await file.path()) ?? "", "utf8");
  const lines = text
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split("\r\n");
  // 처음에는 Items 열이 숨겨져 있고, 작업 열은 값이 없어 빠진다
  expect(lines[0]).toBe("Order,Customer,Region,Status,Total,Placed");
  // 거른 행 전부 — 지금 페이지만이 아니라
  expect(lines).toHaveLength(shown + 1);
  expect(lines.slice(1).every((line) => line.includes(",Pending,"))).toBe(true);
});

test("settings check the fields, save, and show up in the app", async ({ page }) => {
  await page.goto(`${URLS.admin}/#settings`);
  await expect(heading(page)).toHaveText("Settings");
  const name = page.getByRole("textbox", { name: "Store name (required)" });
  await name.fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  // 오류는 입력의 설명으로 읽히고, 포커스가 그 칸으로 간다
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription("Enter a store name.");
  await expect(name).toBeFocused();
  await name.fill("Corner Shop");
  await page.getByRole("combobox", { name: "Order emails" }).selectOption("every");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
  await expect(name).not.toHaveAttribute("aria-invalid");
  // 상단의 상점 이름과 활동 기록이 바뀐다
  await expect(page.getByRole("banner").getByText("Corner Shop")).toBeVisible();
  await page.getByRole("link", { name: "Overview" }).click();
  await expect(page.getByText("updated 2 store settings")).toBeVisible();
});

test("an empty result explains itself and clears the filters", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  await page.getByRole("searchbox", { name: "Search orders" }).fill("no such customer");
  const table = page.getByRole("table", { name: "Orders", exact: true });
  await expect(table.getByRole("heading", { name: "No orders match these filters" })).toBeVisible();
  await table.getByRole("button", { name: "Clear filters" }).click();
  // 필터가 모두 풀려 전체 주문이 보인다
  await expect(page.getByText(/^(\d+) of \1 orders$/)).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search orders" })).toHaveValue("");
});

test("refunds ask first, from the menu and in bulk", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const count = page.locator("output").filter({ hasText: / of \d+ orders$/ });
  const before = Number((await count.innerText()).split(" ")[0]);
  const trigger = page.getByRole("button", { name: /^Actions for ORD-/ }).first();
  const id = ((await trigger.getAttribute("aria-label")) ?? "").replace("Actions for ", "");
  await trigger.click();
  await page.getByRole("menuitem", { name: "Refund" }).click();
  const dialog = page.getByRole("alertdialog", { name: `Refund ${id}?` });
  await expect(dialog).toBeVisible();
  // 처음 포커스는 취소, Esc 는 아무것도 바꾸지 않는다
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(count).toHaveText(new RegExp(`^${before} of`));

  // 두 개를 골라 일괄 환불 — 확인하면 목록(대기 중)에서 빠지고 선택이 비워진다
  const boxes = page.getByRole("checkbox", { name: /ORD-/ });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  const bulk = page.getByRole("alertdialog", { name: "Refund 2 orders?" });
  await bulk.getByRole("button", { name: /^Refund \$/ }).click();
  await expect(bulk).toBeHidden();
  await expect(count).toHaveText(new RegExp(`^${before - 2} of`));
  await expect(page.getByText("2 orders marked as refunded.")).toBeVisible();
});
