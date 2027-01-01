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

test("the sidebar folds from the build, at the width a Tailwind class sets", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const nav = page.getByRole("navigation", { name: "Main" });
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
  // 너비: 기본 64px ← [--admin-sidebar-collapsed-width:4.5rem] (그리드 첫 칸)
  const shell = page.locator("[data-sidebar-collapsed]");
  await expect
    .poll(() => shell.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ")[0]))
    .toBe("72px");
  // 키보드로 닿은 링크는 이름을 아이콘 줄 밖 풍선으로 보인다
  await nav.getByRole("link", { name: "Overview" }).focus();
  await page.keyboard.press("Tab");
  const name = nav.getByRole("link", { name: /^Orders/ }).getByText("Orders", { exact: true });
  await expect(name).toBeVisible();
  const box = await name.boundingBox();
  const rail = await nav.boundingBox();
  expect(box && rail && box.x).toBeGreaterThan((rail?.x ?? 0) + (rail?.width ?? 0));
});

test("Tailwind utilities override the drawer and a column resizes from the build", async ({
  page,
}) => {
  const style = (locator: ReturnType<typeof page.locator>, prop: string) =>
    locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

  // 열 너비: ←/→ 로 16px 씩, 칸에 inline 너비가 붙는다
  const table = page.getByRole("table", { name: "Orders", exact: true });
  await expect(table.locator("tbody tr").first()).toBeVisible();
  const handle = table.getByRole("separator", { name: /Customer/ });
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  const th = table.getByRole("columnheader", { name: /Customer/ });
  const first = Number.parseFloat(await th.evaluate((el) => (el as HTMLElement).style.width));
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(async () => Number.parseFloat(await th.evaluate((el) => (el as HTMLElement).style.width)))
    .toBe(first + 16);

  // 대화상자: 기본 Canvas ← bg-amber-50, 본문 여백 16px ← p-8
  await page.getByRole("button", { name: "Export" }).click();
  const drawer = page.getByRole("dialog", { name: "Export orders" });
  await expect(drawer).toBeVisible();
  expect(await style(drawer, "background-color")).not.toBe("rgb(255, 255, 255)");
  const body = drawer.getByText("3 orders will be exported as CSV.").locator("..");
  expect(await style(body, "padding-top")).toBe("32px");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});
