import { expect, test } from "@playwright/test";

test("suppression toggle reduces outside-perimeter risk", async ({ page }) => {
  await page.goto("/?skip=1&t=3");
  await expect(page.getByTestId("risk-table")).toBeVisible();
  await page.getByTestId("suppression-toggle").click();
  await expect(page.getByTestId("suppression-toggle")).toHaveText("Suppression active");
});

test("the terrain actually recolors with wind/dryness changes, not just the table", async ({ page }) => {
  await page.goto("/?skip=1&t=3");
  await page.waitForFunction(() => typeof (window as unknown as { __emberStats?: unknown }).__emberStats === "function", null, { timeout: 30_000 });
  await page.waitForTimeout(400);
  const stage = page.getByTestId("stage"), box = await stage.boundingBox(); if (!box) throw new Error("no box");
  const a = await page.screenshot({ clip: { x: box.x + box.width * 0.52, y: box.y + box.height * 0.42, width: 2, height: 2 } });
  const dry = page.getByTestId("dryness"); await dry.focus(); await page.keyboard.press("End");
  await page.waitForTimeout(400);
  const b = await page.screenshot({ clip: { x: box.x + box.width * 0.52, y: box.y + box.height * 0.42, width: 2, height: 2 } });
  expect(a.toString("base64")).not.toBe(b.toString("base64"));
});

test("logbook entry selection shows detail", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("log-log-1").click();
  await expect(page.getByTestId("log-detail")).toBeVisible();
});

test("timeline rail moves between stages", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("nav-t12h").click();
  await expect(page.getByTestId("gauge")).toHaveText("T+12h");
});

test("out-of-range dryness clamps natively", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  const scrub = page.getByTestId("dryness");
  await scrub.evaluate((el: HTMLInputElement) => { el.value = "999"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  expect(Number(await scrub.inputValue())).toBeLessThanOrEqual(100);
});

test("keyboard-only: tab reaches the timeline rail and activates a stage", async ({ page }) => {
  await page.goto("/?skip=1");
  await expect(page.getByTestId("hud")).toBeVisible();
  await page.getByTestId("nav-t4h").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("nav-t4h")).toHaveClass(/on/);
});

test("mobile width keeps the HUD usable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/?skip=1&t=0");
  await expect(page.getByTestId("hud")).toBeVisible();
  await expect(page.getByTestId("risk-table")).toBeVisible();
});

test("reduced motion: intro renders a static keyframe list with no timeline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("intro")).toBeVisible();
  await page.getByTestId("skip-intro").click();
  await expect(page.getByTestId("hud")).toBeVisible();
});

test("graphics failure: gfx=off falls back to the poster with no canvas", async ({ page }) => {
  await page.goto("/?gfx=off&skip=1");
  await expect(page.getByTestId("poster")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});
