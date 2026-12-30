import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/**
 * examples/tailwind 의 admin.html — 미리 빌드된 @99mini/admin-ui(dist)를 npm 사용자처럼 쓴다.
 * vanilla-extract 플러그인 없이, 두 패키지의 style.css 를 components 레이어로 가져와 Tailwind 유틸리티로 모양을 준다.
 */

test.beforeEach(async ({ page }) => {
  await page.goto(`${URLS.tailwind}/admin.html`);
  await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
});

test("the built package resolves to dist, with every entry point", async ({ page }) => {
  // 세 진입점(기본 · charts · flow)이 모두 그려진다
  await expect(page.getByRole("table", { name: "Orders", exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Orders per day" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Approval steps" })).toBeVisible();
  // 소스(.css.ts)가 아니라 빌드된 CSS 가 레이어 안에 있다
  const layers = await page.evaluate(() => {
    const names: string[] = [];
    const walk = (rules: CSSRuleList) => {
      for (const rule of rules)
        if (rule instanceof CSSLayerBlockRule) {
          names.push(rule.name);
          walk(rule.cssRules);
        }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    return names;
  });
  // 두 패키지의 awesome 블록은 번들하면서 하나로 합쳐진다 — components 안의 awesome
  expect(layers).toContain("components");
  expect(layers).toContain("awesome");
});

test("Tailwind utilities override the admin-ui defaults", async ({ page }) => {
  const style = (locator: ReturnType<typeof page.locator>, prop: string) =>
    locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

  // 머리줄: 기본 Canvas ← bg-emerald-50
  const banner = page.getByRole("banner");
  expect(await style(banner, "background-color")).not.toBe("rgb(255, 255, 255)");
  // 지표 카드: 기본 둥근 모서리 ← rounded-none
  const metric = page.locator("dl").first();
  expect(await style(metric, "border-top-left-radius")).toBe("0px");
  // 표 머리 칸: headerClassName 의 uppercase
  const th = page.getByRole("columnheader", { name: /Total/ });
  expect(await style(th, "text-transform")).toBe("uppercase");
  // 차트 계열 색: 조상에서 바꾼 --chart-1 을 따른다
  const line = page.locator('svg path[stroke-width="2"]').first();
  expect(await style(line, "stroke")).toBe("rgb(15, 118, 110)");
  // 명령 메뉴 패널: w-[30rem]
  await page.getByRole("button", { name: /^Search/ }).click();
  const palette = page.getByRole("dialog");
  await expect(palette).toBeVisible();
  expect(await style(palette, "width")).toBe("480px");
});

test("behavior works from the build: sorting and command navigation", async ({ page }) => {
  const table = page.getByRole("table", { name: "Orders", exact: true });
  await table.getByRole("button", { name: /Total/ }).click();
  await expect(table.getByRole("row").nth(1)).toContainText("ORD-2");
  await expect(table.getByRole("columnheader", { name: /Total/ })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );

  await page.getByRole("button", { name: /^Search/ }).click();
  await page.keyboard.type("orders");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Orders" }),
  ).toHaveAttribute("aria-current", "page");
});
