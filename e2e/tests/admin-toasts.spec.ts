import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 작업 결과 알림 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("finished work shows a toast that can be dismissed", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders" });
  await table.getByRole("checkbox").nth(1).check();
  await page
    .getByRole("group", { name: "Actions for selected rows" })
    .getByRole("button", { name: "Mark as paid" })
    .click();
  const toasts = page.getByRole("region", { name: "Notifications" });
  await expect(toasts.getByText("1 order marked as paid.")).toBeVisible();
  await toasts.getByRole("button", { name: "Dismiss" }).click();
  await expect(toasts.getByText("1 order marked as paid.")).toHaveCount(0);
});

test("saving settings shows a toast, a validation error stays by the form", async ({ page }) => {
  await page.goto(`${URLS.admin}/#settings`);
  const name = page.getByRole("textbox", { name: "Store name" });
  await name.fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("form").getByText("Fix the highlighted fields to save.")).toBeVisible();
  await name.fill("Corner Shop");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("region", { name: "Notifications" }).getByText("Settings saved."),
  ).toBeVisible();
});
