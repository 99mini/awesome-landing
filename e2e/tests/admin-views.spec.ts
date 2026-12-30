import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 목록의 저장된 보기 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("saved views follow the filters and can be added", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const views = page.getByRole("group", { name: "Order views" });
  const count = page.locator("output").filter({ hasText: / of \d+ orders$/ });
  // 처음 필터(대기 중)와 같은 보기가 눌려 있고, 그 개수가 목록의 개수와 같다
  const pending = views.getByRole("button", { name: /^Needs action \d+$/ });
  await expect(pending).toHaveAttribute("aria-pressed", "true");
  const shown = (await count.innerText()).split(" ")[0];
  await expect(pending).toHaveAccessibleName(`Needs action ${shown}`);

  await views.getByRole("button", { name: /^All orders/ }).click();
  await expect(count).toHaveText(/^(\d+) of \1 orders$/);
  await expect(pending).toHaveAttribute("aria-pressed", "false");

  // 보기에 없는 조건이면 저장할 수 있고, 저장한 보기가 눌린다
  await page.getByRole("searchbox", { name: "Search orders" }).fill("Grace");
  await views.getByRole("button", { name: "Save view" }).click();
  await expect(views.getByRole("button", { name: /^Saved view 1 \d+$/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(views.getByRole("button", { name: "Save view" })).toBeHidden();
});
