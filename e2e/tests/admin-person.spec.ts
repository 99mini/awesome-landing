import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 고객 칸의 Person (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("customers show initials beside their names", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  // 열 순서(체크박스·펼치기 열)에 기대지 않고 이름(title)이 있는 칸을 찾는다
  const cell = table
    .locator("tbody tr")
    .first()
    .locator("td")
    .filter({ has: page.locator("[title]") });
  const name = (await cell.locator("[title]").first().innerText()).trim();
  const expected = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  await expect(cell.locator('[aria-hidden="true"]').first()).toHaveText(expected);
});
