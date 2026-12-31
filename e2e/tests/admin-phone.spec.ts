import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 폰 화면 (mobile 프로젝트에서만) */

test.skip(({ isMobile }) => !isMobile, "폰 너비에서만 보는 동작");

test("on a phone the order table scrolls as a whole instead of pinning", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders" });
  const order = table.getByRole("columnheader", { name: /^Order/ });
  await expect(table.locator("tbody tr").first()).toBeVisible();
  // 고정 열(체크박스·주문·작업)이 폭의 절반을 넘어 붙이지 않는다
  await expect(order).not.toHaveAttribute("data-pin");
  await expect(table.getByRole("columnheader", { name: "Actions" })).not.toHaveAttribute(
    "data-pin",
  );
  // 손가락으로 연 주문도 Drawer 로 열린다
  const first = table.locator("tbody tr").first().getByRole("button", { name: /^ORD-/ });
  const id = (await first.textContent())?.trim() ?? "";
  await first.tap();
  await expect(page.getByRole("dialog", { name: id })).toBeVisible();
});

test("on a phone the filters and saved views wrap inside the screen", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const width = page.viewportSize()?.width ?? 0;
  for (const name of ["Region", "Total", "Placed"]) {
    const box = await page
      .getByRole("search", { name: "Order filters" })
      .getByRole("button", { name, exact: true })
      .boundingBox();
    expect(box && box.x + box.width).toBeLessThanOrEqual(width);
  }
  // 페이지 자체는 가로로 스크롤되지 않는다
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
});
