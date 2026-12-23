import { expect, type Page, test } from "@playwright/test";
import type { TimeSpeed } from "scenerystack/scenery-phet";
import type { BombCalorimeterModel } from "../../src/bomb/model/BombCalorimeterModel.js";

type SimulationWindow = {
  phet: {
    sceneryPhet: Record<"TimeSpeed", typeof TimeSpeed>;
    joist: { sim: { selectedScreenProperty: { value: { model: BombCalorimeterModel } } } };
  };
};

test("a coarse-frame Fast trial enables and saves the bomb calibration", async ({ page }) => {
  await page.goto("/?screens=3&ea");
  await page.getByRole("button", { name: "Ignite", exact: true }).waitFor();
  await page.evaluate(() => {
    const phet = (window as unknown as SimulationWindow).phet;
    const model = phet.joist.sim.selectedScreenProperty.value.model;
    model.timeSpeedProperty.value = phet.sceneryPhet.TimeSpeed.FAST;
    model.ignite();
    for (let frame = 0; frame < 40; frame++) {
      model.step(0.5);
    }
    model.timer.isPlayingProperty.value = false;
  });
  const useCalibration = page.getByRole("button", { name: "Use This C_cal", exact: true });
  await expect(useCalibration).toBeEnabled();
  // The pressed value shows in Calibrate mode, where the button is.
  await expect(page.getByText("Your C cal = 10.00 kJ/°C", { exact: true })).toBeAttached();
  await useCalibration.press("Enter");
  await expect(page.getByText("Your C cal = 10.20 kJ/°C", { exact: true })).toBeAttached();
  const saved = await page.evaluate(
    () =>
      (window as unknown as SimulationWindow).phet.joist.sim.selectedScreenProperty.value.model
        .calorimeterConstantProperty.value,
  );
  expect(saved).toBeCloseTo(10.2, 3);
});

/** Records every text put in an aria-live region from now on. */
async function recordAnnouncements(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const announcements: string[] = [];
    (window as unknown as { announcements: string[] }).announcements = announcements;
    for (const region of document.querySelectorAll("[aria-live]")) {
      new MutationObserver(() => {
        const text = region.textContent?.trim();
        if (text) {
          announcements.push(text);
        }
      }).observe(region, { childList: true, characterData: true, subtree: true });
    }
  });
  return () => page.evaluate(() => (window as unknown as { announcements: string[] }).announcements);
}

test("Hess's Law steps can be read, and a new puzzle announces neither steps nor a solution", async ({ page }) => {
  await page.goto("/?screens=4&ea");
  const step = page.getByText("Step 2: CO(g) + 1/2 O₂(g) → CO₂(g), delta H −283.0 kilojoules.", { exact: true });
  await expect(step).toBeAttached();
  const announcements = await recordAnnouncements(page);

  // Solving speaks the step first, then the solution.
  await page.getByRole("checkbox", { name: "Reverse step 2" }).press("Space");
  await expect.poll(async () => (await announcements()).some((text) => text.startsWith("Solved."))).toBe(true);
  const solving = await announcements();
  expect(solving.findIndex((text) => text.startsWith("Step 2 is now"))).toBeGreaterThanOrEqual(0);
  expect(solving.findIndex((text) => text.startsWith("Step 2 is now"))).toBeLessThan(
    solving.findIndex((text) => text.startsWith("Solved.")),
  );

  // Diamond has the same solution as carbon monoxide.
  await page.getByRole("button", { name: /Target Reaction/ }).press("Enter");
  await page.getByRole("option", { name: "Graphite to diamond" }).press("Enter");
  await expect(page.getByText(/^Step 2: C\(s, diamond\)/)).toBeAttached();
  // The next step the student changes is the first thing said about a step or a solution.
  await page.getByRole("checkbox", { name: "Reverse step 1" }).press("Space");
  const sinceChange = async () =>
    (await announcements()).slice(solving.length).filter((text) => /^Solved|is now/.test(text));
  await expect.poll(async () => (await sinceChange()).length).toBeGreaterThan(0);
  expect((await sinceChange())[0]).toMatch(/^Step 1 is now CO₂\(g\) →/);
});

test("the coffee-cup calculation can be read and hides with its panel", async ({ page }) => {
  await page.goto("/?screens=2&ea");
  await page.getByRole("button", { name: "Mix", exact: true }).press("Enter");
  const result = page.getByText(/^ΔH = q rxn \/ n = .* kJ\/mol$/);
  await expect(result).toBeVisible();
  await expect(page.getByText(/^n = 0\.05000 mol H₂O \(neither is in excess\)$/)).toBeAttached();
  await page.getByRole("checkbox", { name: "Show calculation" }).press("Space");
  await expect(result).toBeHidden();
});

test("revealing an unknown announces it", async ({ page }) => {
  await page.goto("/?screens=1&ea");
  await page
    .getByRole("button", { name: /Sample/ })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: /^Sample/ })
    .first()
    .press("Enter");
  await page.getByRole("option", { name: "Unknown A" }).press("Enter");
  const announcements = await recordAnnouncements(page);
  await page.getByRole("checkbox", { name: "Reveal the unknown" }).press("Space");
  await expect.poll(async () => (await announcements()).some((text) => text.startsWith("It is titanium"))).toBe(true);
});
