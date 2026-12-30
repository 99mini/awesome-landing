import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 표의 합계 행 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the summary row adds up every filtered order", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const table = page.getByRole("table", { name: "Orders", exact: true });
  const summary = table.locator("tfoot tr");
  await expect(summary.getByRole("rowheader", { name: "Total" })).toBeVisible();
  // CSV 로 받은 거른 행 전부의 Total 합과 같다
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const text = (await import("node:fs")).readFileSync(
    (await (await download).path()) ?? "",
    "utf8",
  );
  const lines = text.replace(/^﻿/, "").trimEnd().split("\r\n").slice(1);
  const sum = lines.reduce((s, line) => s + Number(line.split(",")[4]), 0);
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  await expect(summary).toContainText(money.format(sum));
});
