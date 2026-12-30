import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 행 펼치기 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("an order row expands to its own activity", async ({ page }) => {
  // 활동 기록은 최근 주문에만 있다 — 개요의 최신 주문 하나를 고른다
  await page.goto(URLS.admin);
  const latest = page.getByRole("table", { name: "Orders, newest first" });
  const id = (await latest.locator("tbody tr").first().locator("td").first().innerText()).trim();

  await page.getByRole("link", { name: "All orders" }).click();
  await page
    .getByRole("group", { name: "Order views" })
    .getByRole("button", { name: /^All orders/ })
    .click();
  await page.getByRole("searchbox", { name: "Search orders" }).fill(id);
  const toggle = page.getByRole("button", { name: `Show details for ${id}` });
  await toggle.click();
  // 펼치면 이름이 바뀐다 — 바뀐 이름으로 찾고, 그 버튼이 가리키는 칸을 본다
  const hide = page.getByRole("button", { name: `Hide details for ${id}` });
  await expect(hide).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator(`[id="${await hide.getAttribute("aria-controls")}"]`);
  // 그 주문의 기록만
  await expect(panel.getByText(`placed ${id}`)).toBeVisible();
  // 행을 연 것이 아니다
  await expect(page.getByRole("dialog")).toBeHidden();
  await hide.click();
  await expect(panel).toBeHidden();
});
