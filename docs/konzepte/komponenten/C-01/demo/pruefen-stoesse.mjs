// Checks demo/stoesse.html in Chromium: stopwatch, temperature control by keyboard, reduced motion, de and en, light and
// dark, a narrow screen. Start the demo first (see ../README-stoesse.md), then:
// node komponenten/teilchen-anzeige/pruefen-stoesse.mjs <url of stoesse.html> [folder for pictures]
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:5173/stoesse.html";
const bilder = process.argv[3];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const errors = [];
let runs = 0;

for (const lang of ["de", "en"])
  for (const colorScheme of ["light", "dark"])
    for (const reducedMotion of ["no-preference", "reduce"])
      for (const width of [320, 900]) {
        const name = `${lang}-${colorScheme}-${reducedMotion}-${width}`;
        const context = await browser.newContext({ colorScheme, reducedMotion, viewport: { width, height: 900 } });
        const page = await context.newPage();
        page.on("pageerror", (error) => errors.push(`${name}: ${error.message}`));
        page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(`${name}: ${m.text()}`));
        await page.goto(`${url}?lang=${lang}`);
        const box = page.locator(".stoesse");
        await box.waitFor();
        const picture = () => box.locator("> svg").innerHTML();
        const moves = async () => {
          const before = await picture();
          await page.waitForTimeout(250);
          return before !== (await picture());
        };
        const uhr = box.getByRole("timer");
        const start = box.locator(".stoesse-start");
        const satz = box.locator("[aria-live]");
        const radius = () => box.locator("> svg .stoesse-kugel").evaluateAll((c) => [c.length, ...new Set(c.map((e) => e.getAttribute("r")))]);

        assert.equal(await moves(), false, `${name}: still before the start`);
        assert.deepEqual(await radius(), [20, "11"]);
        await start.focus();
        await page.keyboard.press("Enter");
        assert.equal(await moves(), true, `${name}: moves`);
        if (reducedMotion === "reduce") assert.equal(await box.locator(".stoesse-blitz").count(), 0, `${name}: no flash`);
        await page.keyboard.press("Space");
        assert.equal(await moves(), false, `${name}: paused`);
        assert.notEqual(await uhr.innerText(), await satz.innerText());

        const regler = box.getByRole("slider");
        await regler.focus();
        await page.keyboard.press("End");
        assert.equal(await regler.getAttribute("aria-valuetext"), "warm", `${name}: keyboard`);
        assert.match(await uhr.innerText(), lang === "de" ? /0,0 s/ : /0\.0 s/, `${name}: reset by temperature`);
        await start.click();
        await page.waitForFunction(() => /Fertig|Done/.test(document.querySelector("[aria-live]").textContent), null, { timeout: 15000 });
        const warm = Number((await uhr.innerText()).match(/[\d.,]+/)[0].replace(",", "."));
        assert.equal(await moves(), false, `${name}: stops at the end`);
        assert.equal(await start.getAttribute("aria-disabled"), "true");
        await regler.focus();
        await page.keyboard.press("Home");
        await box.locator(".stoesse-sofort").click();
        const kalt = Number((await uhr.innerText()).match(/[\d.,]+/)[0].replace(",", "."));
        assert.ok(kalt > 3 * warm, `${name}: cold ${kalt} s, warm ${warm} s`);
        assert.equal(await box.locator(".stoesse-messungen li").count(), 2);
        assert.doesNotMatch(await box.innerText(), /undefined|\{/, `${name}: texts`);
        for (const each of await box.locator("button, input").all()) {
          const size = await each.boundingBox();
          assert.ok(size.height >= 44 && size.width >= 44, `${name}: target ${size.width}x${size.height}`);
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${name}: overflows by ${overflow}px`);
        if (bilder && reducedMotion === "reduce") await page.screenshot({ path: `${bilder}/stoesse-${name}.png`, fullPage: true });
        if (width === 900 && reducedMotion === "reduce") console.log(lang, "kalt", kalt, "warm", warm);
        runs++;
        await context.close();
      }

await browser.close();
assert.deepEqual(errors, []);
console.log(`ok: ${runs} combinations`);
