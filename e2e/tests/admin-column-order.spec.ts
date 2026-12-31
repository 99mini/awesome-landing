import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 표 열 순서 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

const at = (list: string[], name: string) => list.indexOf(name);

test("columns move with the picker's buttons", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders" });
  const names = async () =>
    (await table.getByRole("columnheader").allTextContents()).map((t) =>
      t.replaceAll(/[↑↓]/g, "").trim(),
    );
  // 표가 다 그려진 뒤에 처음 순서를 읽는다 — 그 전에는 머리 칸이 비어 있어 기대값이 -1 이 된다
  await expect(table.locator("tbody tr").first()).toBeVisible();
  const before = await names();
  expect(before).toContain("Customer");

  await page.getByRole("button", { name: "Columns" }).click();
  await page.getByRole("button", { name: "Move Region up" }).click();
  // 고객 열과 지역 열이 자리를 바꾼다
  await expect.poll(async () => at(await names(), "Region")).toBe(at(before, "Customer"));
  // 목록 맨 위(주문 열은 숨길 수 없어 목록에 없다)에 닿아 위로가 꺼지고, 포커스는 아래로 버튼에
  await expect(page.getByRole("button", { name: "Move Region up" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Move Region down" })).toBeFocused();
});

test("reset puts the columns back", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders" });
  await expect(table.locator("tbody tr").first()).toBeVisible();
  const names = async () =>
    (await table.getByRole("columnheader").allTextContents()).map((t) =>
      t.replaceAll(/[↑↓]/g, "").trim(),
    );
  const before = await names();
  await page.getByRole("button", { name: "Columns" }).click();
  await page.getByRole("button", { name: "Move Region up" }).click();
  await page.getByRole("checkbox", { name: "Items" }).check();
  await expect.poll(names).not.toEqual(before);
  await page.getByRole("button", { name: "Reset columns" }).click();
  await expect.poll(names).toEqual(before);
});
