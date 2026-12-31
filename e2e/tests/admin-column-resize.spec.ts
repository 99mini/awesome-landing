import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 표 열 너비 조절 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("order columns resize with the keyboard and reset with Enter", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const header = page.getByRole("columnheader", { name: /^Customer/ });
  const handle = page.getByRole("separator", { name: "Resize Customer" });
  const width = async () => Math.round((await header.boundingBox())?.width ?? 0);
  // 행이 다 그려진 뒤에 잰다 — 그 전에는 열 너비가 아직 움직인다
  await expect(
    page.getByRole("table", { name: "Orders" }).locator("tbody tr").first(),
  ).toBeVisible();
  await handle.focus();
  await expect(handle).toHaveAttribute("aria-valuenow", String(await width()));
  const before = await width();
  await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(width).toBe(before + 64);
  await expect(handle).toHaveAttribute("aria-valuenow", String(before + 64));

  await page.keyboard.press("Enter");
  await expect.poll(width).toBe(before);
});
