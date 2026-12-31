import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 화면 상태를 주소에 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("filters, sort, page and the open order survive a reload", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  // 기본 보기는 쿼리 없이
  await expect(
    page.getByRole("table", { name: "Orders" }).locator("tbody tr").first(),
  ).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#orders");

  await page
    .getByRole("group", { name: "Order views" })
    .getByRole("button", { name: /^All orders/ })
    .click();
  const table = page.getByRole("table", { name: "Orders" });
  await table.getByRole("button", { name: "Total" }).click();
  await table.getByRole("button", { name: "Total" }).click();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page).toHaveURL(/#orders\?all&sort=-total&page=2$/);

  const firstOrder = table.locator("tbody tr").first().getByRole("button", { name: /^ORD-/ });
  const id = (await firstOrder.textContent())?.trim() ?? "";
  await firstOrder.click();
  await expect(page).toHaveURL(new RegExp(`&open=${id}$`));

  await page.reload();
  await expect(page.getByRole("dialog", { name: id })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Page 2 of", { exact: false })).toBeVisible();
  await expect(table.getByRole("columnheader", { name: /^Total/ })).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await expect(
    page.getByRole("group", { name: "Order views" }).getByRole("button", { name: /^All orders/ }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a shared link opens with its filters, and bad values are dropped", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders?status=Paid,Nope&total=100..150&placed=2026-12-01..soon`);
  const filters = page.getByRole("search", { name: "Order filters" });
  await expect(filters.getByRole("button", { name: "Status: Paid" })).toBeVisible();
  await expect(filters.getByRole("button", { name: "Total: $100 – $150" })).toBeVisible();
  // 날짜 끝이 잘못되어 시작만 남는다
  await expect(page).toHaveURL(/placed=2026-12-01\.\.(&|$)/);
  await expect(page).not.toHaveURL(/Nope/);
});

test("typing a new address on the orders view reads it again", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders?all&sort=bogus`);
  // 없는 열로는 정렬하지 않고 주소에서도 지운다
  await expect(page).toHaveURL(/#orders\?all$/);
  await page.evaluate(() => {
    window.location.hash = "orders?region=West";
  });
  const filters = page.getByRole("search", { name: "Order filters" });
  await expect(filters.getByRole("button", { name: "Region: West" })).toBeVisible();
});

test("going to another view drops the query", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders?all&page=2`);
  await page.getByRole("link", { name: "Calendar" }).click();
  await expect(page).toHaveURL(/#calendar$/);
  await page.getByRole("link", { name: "Orders" }).click();
  await expect(page).toHaveURL(/#orders$/);
});
