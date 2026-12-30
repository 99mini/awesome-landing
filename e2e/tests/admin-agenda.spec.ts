import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 캘린더 일정 목록 보기 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the agenda lists December's days with events", async ({ page }) => {
  await page.goto(`${URLS.admin}/#calendar`);
  await page.getByRole("group", { name: "View" }).getByRole("button", { name: "Agenda" }).click();
  const list = page.getByRole("list", { name: /calendar/i });
  const days = list.getByRole("heading", { level: 3 });
  await expect(days.first()).toBeVisible();
  // 날짜 순, 모두 12월
  const dates = await days
    .locator("time")
    .evaluateAll((els) => els.map((e) => e.getAttribute("datetime") ?? ""));
  expect(dates).toEqual(dates.toSorted());
  expect(dates.every((d) => d.startsWith("2026-12-"))).toBe(true);
  // 같은 날 시각 순 — 17일은 9:30 스탠드업이 14:00 리뷰보다 먼저
  const day17 = list
    .getByRole("listitem")
    .filter({ has: page.locator('time[datetime="2026-12-17"]') });
  await expect(day17.getByRole("listitem")).toHaveText([/Team standup/, /Supplier review/]);
});
