import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 번호 복사 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("the order drawer copies the order ID", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium only");
  await page.goto(`${URLS.admin}/#orders`);
  const opener = page.getByRole("button", { name: /^ORD-/ }).first();
  const id = await opener.innerText();
  await opener.click();
  const drawer = page.getByRole("dialog", { name: id });
  await drawer.getByRole("button", { name: "Copy order ID" }).click();
  await expect(drawer.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(id);
});
