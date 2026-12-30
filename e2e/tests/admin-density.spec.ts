import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 표의 촘촘한 행 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("compact rows fit more orders in the same height", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  const height = () =>
    table
      .locator("tbody tr")
      .first()
      .evaluate((r) => r.getBoundingClientRect().height);
  const before = await height();
  await page.getByRole("checkbox", { name: "Compact rows" }).check();
  await expect(table).toHaveAttribute("data-density", "compact");
  expect(await height()).toBeLessThan(before);
});
