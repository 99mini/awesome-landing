import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 금액 범위 필터 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the total filter keeps orders within the range", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  await page
    .getByRole("group", { name: "Order views" })
    .getByRole("button", { name: /^All orders/ })
    .click();
  // 표의 정렬 버튼도 "Total" 이라 필터 막대 안에서 찾는다
  const filters = page.getByRole("search", { name: "Order filters" });
  await filters.getByRole("button", { name: "Total", exact: true }).click();
  const range = page.getByRole("group", { name: "Total" });
  await range.getByRole("spinbutton", { name: "Min" }).fill("100");
  await range.getByRole("spinbutton", { name: "Max" }).fill("150");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Total: $100 – $150" })).toBeVisible();

  // 내려받은 CSV 의 금액이 모두 범위 안 — 지금 쪽만이 아니라 거른 행 전부
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const text = (await import("node:fs")).readFileSync(
    (await (await download).path()) ?? "",
    "utf8",
  );
  const totals = text
    .replace(/^﻿/, "")
    .trimEnd()
    .split("\r\n")
    .slice(1)
    .map((line) => Number(line.split(",")[4]));
  expect(totals.length).toBeGreaterThan(0);
  expect(totals.every((t) => t >= 100 && t <= 150)).toBe(true);

  // 칩으로 지우면 범위가 풀린다
  await page.getByRole("button", { name: "Remove Total filter" }).click();
  await expect(filters.getByRole("button", { name: "Total", exact: true })).toBeVisible();
});
