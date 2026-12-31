import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 사이드바 접기 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the sidebar narrows to icons and the links keep their names", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${URLS.admin}/#overview`);
  const nav = page.getByRole("navigation", { name: "Main" });
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect.poll(async () => Math.round((await nav.boundingBox())?.width ?? 0)).toBeLessThan(64);
  // 이름이 감춰져도 링크로 이동할 수 있다
  await nav.getByRole("link", { name: "Orders" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect(nav.getByText("Orders", { exact: true })).toBeVisible();
});
