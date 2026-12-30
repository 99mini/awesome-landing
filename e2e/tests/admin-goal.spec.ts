import { expect, test } from "./fixtures";
import { URLS } from "./urls";

/** 관리자 데모 — 설정의 매출 목표가 개요의 Meter 로 이어지는지 (기능마다 파일을 나눠 PR 끼리 겹치지 않게) */

test("the revenue goal in settings drives the overview meter", async ({ page }) => {
  await page.goto(URLS.admin);
  const meter = page.getByRole("meter", { name: "Paid revenue" });
  await expect(meter).toHaveAttribute("aria-valuemax", "15000");
  const text = (await meter.getAttribute("aria-valuetext")) ?? "";
  // "$X of $15,000" — 막대 옆의 글자와 같은 값
  expect(text).toMatch(/^\$[\d,]+ of \$15,000$/);
  const paid = Number(text.split(" of ")[0]?.replace(/[$,]/g, ""));
  // 아직 못 미쳤으면 남은 금액을 말하고 색을 칠하지 않는다
  await expect(meter).toHaveAccessibleDescription(/^\d+% of the goal, \$[\d,]+ to go\.$/);
  await expect(meter).not.toHaveAttribute("data-tone");

  // 목표를 실제 매출보다 낮추면 달성으로 바뀐다
  await page.getByRole("link", { name: "Change goal" }).click();
  const goal = page.getByRole("spinbutton", { name: "Monthly revenue goal (required)" });
  await goal.fill(String(paid - 100));
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
  await page.getByRole("link", { name: "Overview" }).click();
  await expect(meter).toHaveAttribute("aria-valuenow", String(paid - 100));
  await expect(meter).toHaveAttribute("data-tone", "success");
  await expect(meter).toHaveAccessibleDescription(/^Goal reached: \d+% of \$/);
});
