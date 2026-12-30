import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 개요의 매출 상위 고객 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("top customers are ranked from the paid orders", async ({ page }) => {
  await page.goto(URLS.admin);
  const list = page.getByRole("list", { name: "Top customers by paid revenue" });
  const rows = list.getByRole("listitem");
  await expect(rows).toHaveCount(5);
  const amount = async (i: number) =>
    Number(((await rows.nth(i).innerText()).match(/\$([\d,]+)/)?.[1] ?? "0").replace(/,/g, ""));
  // 큰 순서
  const values = await Promise.all([0, 1, 2, 3, 4].map(amount));
  expect(values).toEqual(values.toSorted((a, b) => b - a));
});
