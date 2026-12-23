// Checks the demo in Chromium: operation, pause, reduced motion, a narrow screen, de and en, light and dark.
// Start the demo first (see README.md), then: node komponenten/teilchen-anzeige/pruefen.mjs <url> [folder for pictures]
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:5173/";
const bilder = process.argv[3];
// CHROMIUM=<path> where the browser of this Playwright version is not installed
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const errors = [];

for (const lang of ["de", "en"])
  for (const colorScheme of ["light", "dark"])
    for (const reducedMotion of ["no-preference", "reduce"])
      for (const width of [320, 900]) {
        const name = `${lang}-${colorScheme}-${reducedMotion}-${width}`;
        const context = await browser.newContext({ colorScheme, reducedMotion, viewport: { width, height: 900 } });
        const page = await context.newPage();
        page.on("pageerror", (error) => errors.push(`${name}: ${error.message}`));
        page.on(
          "console",
          (message) => ["error", "warning"].includes(message.type()) && errors.push(`${name}: ${message.text()}`),
        );
        await page.goto(`${url}?lang=${lang}`);
        const box = page.locator(".teilchen-anzeige").first();
        const picture = () => box.locator("> svg").innerHTML();
        const moves = async () => {
          const before = await picture();
          await page.waitForTimeout(300);
          return before !== (await picture());
        };
        const pause = box.locator(".teilchen-anzeige-pause");
        const moveWord = lang === "de" ? "Bewegen" : "Move";

        if (reducedMotion === "reduce") {
          assert.equal(await moves(), false, `${name}: still`);
          assert.match(await pause.innerText(), new RegExp(moveWord), `${name}: offers to move`);
          await pause.click();
          assert.equal(await moves(), true, `${name}: moves on request`);
          await pause.click();
        } else {
          assert.equal(await moves(), true, `${name}: moves`);
          await pause.focus();
          await page.keyboard.press("Enter");
          assert.equal(await moves(), false, `${name}: paused by keyboard`);
          assert.match(await pause.innerText(), new RegExp(moveWord));
          await page.keyboard.press("Space");
          assert.equal(await moves(), true, `${name}: moves again`);
          await pause.click();
        }

        const radios = box.getByRole("radio");
        const satz = box.locator("[aria-live]");
        const first = await satz.innerText();
        await radios.first().focus();
        await page.keyboard.press("ArrowRight");
        assert.equal(await radios.nth(1).getAttribute("aria-checked"), "true", `${name}: arrow`);
        assert.equal(await radios.nth(1).evaluate((element) => element === document.activeElement), true);
        assert.notEqual(await satz.innerText(), first);
        assert.equal(await moves(), false, `${name}: stays paused after switching`);
        await page.keyboard.press("End");
        assert.equal(await radios.last().getAttribute("aria-checked"), "true", `${name}: End`);
        await page.keyboard.press("ArrowRight");
        assert.equal(await radios.first().getAttribute("aria-checked"), "true", `${name}: wraps`);
        await radios.last().click();
        assert.equal(await box.locator("> svg circle").count(), 24, `${name}: number of balls`);

        for (const button of await page.locator("button").all()) {
          const size = await button.boundingBox();
          assert.ok(size.height >= 44 && size.width >= 44, `${name}: target ${size.width}x${size.height}`);
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${name}: overflows by ${overflow}px`);
        if (bilder && reducedMotion === "reduce")
          await page.screenshot({ path: `${bilder}/${name}.png`, fullPage: true });
        await context.close();
      }

await browser.close();
assert.deepEqual(errors, []);
console.log("ok: 16 combinations of language, colour scheme, motion and width");
