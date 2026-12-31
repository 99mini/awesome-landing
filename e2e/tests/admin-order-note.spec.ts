import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 메모 편집 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("a note is saved from the order drawer and marked in the table", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders" });
  const first = table.locator("tbody tr").first().getByRole("button", { name: /^ORD-/ });
  const id = (await first.textContent())?.trim() ?? "";
  await first.click();
  const drawer = page.getByRole("dialog", { name: id });
  const save = drawer.getByRole("button", { name: "Save note" });
  await expect(save).toBeDisabled();
  await drawer.getByRole("textbox", { name: "Internal note" }).fill("  Call before shipping  ");
  await save.click();
  await expect(
    page.getByRole("region", { name: "Notifications" }).getByText("Note saved."),
  ).toBeVisible();
  // 앞뒤 공백은 지우고 저장한다
  await expect(drawer.getByRole("textbox", { name: "Internal note" })).toHaveValue(
    "Call before shipping",
  );
  await expect(save).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(
    table.getByRole("button", { name: new RegExp(`^${id}\\s+with a note$`) }),
  ).toBeVisible();
});

test("closing with an unsaved note asks first", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const first = page
    .getByRole("table", { name: "Orders" })
    .locator("tbody tr")
    .first()
    .getByRole("button", { name: /^ORD-/ });
  const id = (await first.textContent())?.trim() ?? "";
  await first.click();
  const drawer = page.getByRole("dialog", { name: id });
  const note = drawer.getByRole("textbox", { name: "Internal note" });
  await note.fill("Half a thought");
  await page.keyboard.press("Escape");

  const confirm = page.getByRole("alertdialog", { name: "Discard your note?" });
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Keep editing" }).click();
  await expect(note).toHaveValue("Half a thought");

  await page.keyboard.press("Escape");
  await confirm.getByRole("button", { name: "Discard" }).click();
  await expect(drawer).toBeHidden();
  // 다시 열면 저장한 값(없음)부터
  await first.click();
  await expect(note).toHaveValue("");
});
