import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — ? 로 여는 단축키 목록 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("? lists the keyboard shortcuts", async ({ page }) => {
  await page.goto(URLS.admin);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Overview");
  await page.keyboard.press("?");
  const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(dialog).toBeVisible();
  // 명령 메뉴의 단축키가 같은 묶음으로
  await expect(dialog.getByRole("heading", { name: "Actions" })).toBeVisible();
  await expect(dialog.locator("dt", { hasText: "Show pending orders" })).toBeVisible();
  await expect(dialog.locator("kbd", { hasText: "G P" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
