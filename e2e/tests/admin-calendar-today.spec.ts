import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 캘린더의 오늘은 데모의 "지금"(12월 28일) (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the calendar's today is the demo's now", async ({ page }) => {
  await page.goto(`${URLS.admin}/#calendar`);
  await expect(page.getByRole("button", { name: /^Monday, December 28, 2026/ })).toHaveAttribute(
    "aria-current",
    "date",
  );
});
