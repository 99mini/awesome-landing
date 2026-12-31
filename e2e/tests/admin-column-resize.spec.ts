import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 주문 표 열 너비 조절 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("order columns resize with the keyboard and reset with Enter", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const header = page.getByRole("columnheader", { name: /^Customer/ });
  const handle = page.getByRole("separator", { name: "Resize Customer" });
  const width = async () => Math.round((await header.boundingBox())?.width ?? 0);
  // 행이 다 그려진 뒤에 잰다 — 그 전에는 열 너비가 아직 움직인다
  await expect(
    page.getByRole("table", { name: "Orders" }).locator("tbody tr").first(),
  ).toBeVisible();
  await handle.focus();
  await expect(handle).toHaveAttribute("aria-valuenow", String(await width()));
  const before = await width();
  // 정한 너비(인라인 width)는 누른 순간의 너비 + 64 로 정해진다 — 화면 너비는 레이아웃에 따라 몇 px 흔들릴 수 있다
  await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(() => header.evaluate((th) => th.style.width)).toBe(`${before + 64}px`);
  await expect.poll(width).toBeGreaterThan(before + 32);

  // Enter 는 정한 너비를 지운다 — 내용에 맞춘 너비는 그 사이 글꼴·레이아웃으로 몇 px 달라질 수 있어
  // 처음 잰 값과 비교하지 않고, 인라인 width 가 없어졌는지와 값이 화면 너비와 같은지로 본다
  await page.keyboard.press("Enter");
  await expect.poll(() => header.evaluate((th) => th.style.width)).toBe("");
  await expect.poll(async () => handle.getAttribute("aria-valuenow")).toBe(String(await width()));
});

test("the customer column narrows below its minimum width when resized", async ({ page }) => {
  await page.goto(`${URLS.admin}/#orders`);
  const header = page.getByRole("columnheader", { name: /^Customer/ });
  const handle = page.getByRole("separator", { name: "Resize Customer" });
  await expect(
    page.getByRole("table", { name: "Orders" }).locator("tbody tr").first(),
  ).toBeVisible();
  // 데모가 준 최소 너비(176px)는 내용에 맞춘 너비일 때만 — 손으로 줄이면 인라인 너비가 이긴다
  await handle.focus();
  for (const _ of [1, 2, 3, 4]) await page.keyboard.press("Shift+ArrowLeft");
  await expect
    .poll(async () => Math.round((await header.boundingBox())?.width ?? 0))
    .toBeLessThan(176);
});
