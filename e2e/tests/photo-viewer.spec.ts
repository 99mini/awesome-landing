import { expect, test } from "./fixtures.ts";

test.describe("photo viewer", () => {
  test("moves with keys and returns to the cell of the photo last shown", async ({ page }) => {
    await page.goto("/?interaction=photo-viewer");
    const gallery = page.locator("dialog").first();
    await gallery.getByRole("button", { name: "Forest" }).click();
    const viewer = page.getByRole("dialog", { name: "Forest", exact: true });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByText("2 of 6")).toBeVisible();

    // ←/→ 는 갤러리 모달이 아니라 사진을 넘긴다
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("dialog", { name: "Sea", exact: true })).toBeVisible();
    await expect(page).toHaveURL(/interaction=photo-viewer/);

    // 사진을 눌러도 키보드가 이어진다 (다 넘어간 뒤에)
    await page.waitForTimeout(700);
    const box = (await page.getByRole("dialog", { name: "Sea", exact: true }).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.keyboard.press("End");
    await expect(page.getByRole("dialog", { name: "Cliff", exact: true })).toBeVisible();

    // Esc 는 안쪽만 닫고, 마지막에 본 사진의 칸에 포커스를 준다
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).toHaveCount(1);
    await expect(page.locator(":focus")).toHaveText("Cliff");
    await expect(page).toHaveURL(/interaction=photo-viewer/);
  });

  test("swipes past the threshold, stays put below it, and does not close on release", async ({
    page,
  }) => {
    await page.goto("/?interaction=photo-viewer");
    await page.locator("dialog").first().getByRole("button", { name: "Dusk" }).click();
    const viewer = (name: string) => page.getByRole("dialog", { name, exact: true });
    await expect(viewer("Dusk")).toBeVisible();
    await expect(viewer("Dusk").getByText("1 of 6")).toBeVisible();

    const box = (await viewer("Dusk").boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const drag = async (dx: number) => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // 천천히 — 빠르게 밀기가 아니라 거리로 판정되게
      for (let i = 1; i <= 8; i++) {
        await page.mouse.move(cx + (dx * i) / 8, cy);
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(150);
      await page.mouse.up();
    };

    await drag(-40);
    await page.waitForTimeout(200);
    await expect(viewer("Dusk")).toBeVisible();
    await drag(-140);
    await expect(viewer("Forest")).toBeVisible();
    await page.waitForTimeout(600);
    await drag(140);
    await expect(viewer("Dusk")).toBeVisible();
  });

  test("the photo lands exactly on its cell when closing", async ({ page }) => {
    await page.goto("/?interaction=photo-viewer");
    const cell = page.locator("dialog").first().getByRole("button", { name: "Field" });
    const viewer = page.getByRole("dialog", { name: "Field", exact: true });

    // 느린 환경에서는 끝나기 직전 프레임이 빠질 수 있다 — 그때는 다시 열고 닫는다
    await expect(async () => {
      await cell.click();
      await expect(viewer).toBeVisible();
      await page.waitForTimeout(700);
      // 닫기를 누른 뒤 사라지기 직전 프레임에서, 사진과 칸이 얼마나 어긋났는지
      const gap = await page.evaluate(async () => {
        const dialog = document.querySelector<HTMLElement>("dialog[aria-label='Field']")!;
        const frame = dialog.querySelector<HTMLElement>("[style*='clip-path']")!;
        const trigger = document.querySelector<HTMLElement>("button[aria-expanded='true']")!;
        dialog.querySelector<HTMLButtonElement>("button[aria-label='Close']")!.click();
        let last = Number.POSITIVE_INFINITY;
        while (frame.isConnected) {
          const [a, b] = [frame.getBoundingClientRect(), trigger.getBoundingClientRect()];
          // Field 는 1:1 이라 잘리는 부분 없이 칸과 같은 상자가 된다
          last = Math.max(
            Math.abs(a.x - b.x),
            Math.abs(a.y - b.y),
            Math.abs(a.width - b.width),
            Math.abs(a.height - b.height),
          );
          await new Promise(requestAnimationFrame);
        }
        return last;
      });
      expect(gap).toBeLessThan(2);
    }).toPass({ timeout: 15_000 });
    await expect(page.locator(":focus")).toHaveText("Field");
  });

  test("double tap zooms where tapped, drags pan, and a downward swipe closes", async ({
    page,
  }) => {
    await page.goto("/?interaction=photo-viewer");
    await page.locator("dialog").first().getByRole("button", { name: "Field" }).click();
    const viewer = page.getByRole("dialog", { name: "Field", exact: true });
    await expect(viewer).toBeVisible();
    // 다 커진 뒤의 자리 — 사진이 다 열리고(inset 0, transform 없음), 감싼 갤러리 모달도 움직임을 멈췄을 때
    const frame = viewer.locator('[style*="clip-path"]');
    let last = "";
    await expect
      .poll(async () => {
        const open = await frame.evaluate((el) => {
          const style = (el as HTMLElement).style;
          return style.clipPath.startsWith("inset(0px") && ["none", ""].includes(style.transform);
        });
        const now = JSON.stringify(await frame.boundingBox());
        const still = open && now === last;
        last = now;
        return still;
      })
      .toBe(true);

    // 두 번 탭 → 확대 버튼이 "축소"로. 두 탭 사이가 300ms 안이어야 한다 — 러너가 바빠 늦으면 다시 친다
    // (한 번 탭은 아무 일도 하지 않으므로 다시 쳐도 상태가 꼬이지 않는다)
    await expect(async () => {
      // 좌표가 아니라 사진 틀을 누른다 — Playwright 가 그 요소가 실제로 포인터를 받을 때까지 기다린다
      const now = (await frame.boundingBox())!;
      await frame.dblclick({ position: { x: now.width * 0.4, y: now.height * 0.4 } });
      await expect(viewer.getByRole("button", { name: "Zoom out" })).toHaveAttribute(
        "aria-pressed",
        "true",
        { timeout: 1000 },
      );
    }).toPass({ timeout: 10_000 });
    // 확대 중에는 끌어도 넘어가지 않는다 (확대한 사진 위에서 — 위치는 지금 다시 잰다)
    const zoomedBox = (await frame.boundingBox())!;
    const px = zoomedBox.x + zoomedBox.width / 2;
    const py = zoomedBox.y + zoomedBox.height / 2;
    await page.mouse.move(px, py);
    await page.mouse.down();
    for (let i = 1; i <= 4; i++) await page.mouse.move(px - i * 20, py);
    await page.mouse.up();
    await expect(page.getByRole("dialog", { name: "Field", exact: true })).toBeVisible();
    await page.keyboard.press("0");
    await expect(viewer.getByRole("button", { name: "Zoom in" })).toBeVisible();

    // 아래로 밀면 닫힌다
    await page.waitForTimeout(500);
    const rest = (await frame.boundingBox())!;
    const cx = rest.x + rest.width / 2;
    const cy = rest.y + rest.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(cx, cy + i * 20);
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    await expect(page.locator("dialog")).toHaveCount(1);
    await expect(page).toHaveURL(/interaction=photo-viewer/);
  });
});
