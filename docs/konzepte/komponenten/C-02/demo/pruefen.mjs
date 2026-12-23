// Checks the demo in Chromium: operation by mouse and keyboard, reduced motion, a narrow screen, de and en, light and
// dark, axe. Start the demo first (see README.md), then:
// node komponenten/versuch-anzeige/pruefen.mjs <url> [folder for pictures]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const url = process.argv[2] ?? "http://localhost:5173/";
const bilder = process.argv[3];
// CHROMIUM=<path> where the browser of this Playwright version is not installed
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
        await page.locator(".versuch").first().waitFor();

        for (const section of await page.locator("section").all()) {
          const id = await section.getAttribute("id");
          const box = section.locator(".versuch");
          const zurueck = box.getByRole("button").first();
          const weiter = box.locator(".versuch-weiter");
          const satz = box.locator("[aria-live] p");
          const steps = Number((await satz.innerText()).match(/\d+\D+(\d+)/)[1]);
          assert.match(await satz.innerText(), lang === "de" ? /^Schritt 1 von/ : /^Step 1 of/, `${name} ${id}`);
          assert.equal(await zurueck.getAttribute("aria-disabled"), "true", `${name} ${id}: no back at the start`);
          await weiter.focus();
          for (let n = 1; n <= steps; n++) {
            assert.match(await satz.innerText(), new RegExp(`^\\S+ ${n} `), `${name} ${id}: step ${n}`);
            assert.doesNotMatch(await box.innerText(), /undefined|\{/, `${name} ${id}: texts`);
            if (bilder && reducedMotion === "reduce")
              await box.screenshot({ path: `${bilder}/${name}-${id}-${n}.png` });
            if (n < steps) await page.keyboard.press(n % 2 ? "Enter" : "Space");
          }
          await page.keyboard.press("Enter");
          assert.match(await satz.innerText(), new RegExp(`^\\S+ ${steps} `), `${name} ${id}: stays at the end`);
          assert.equal(await weiter.evaluate((e) => e === document.activeElement), true, `${name} ${id}: focus stays`);
          await zurueck.click();
          assert.match(await satz.innerText(), new RegExp(`^\\S+ ${steps - 1} `), `${name} ${id}: back`);
          for (const button of [zurueck, weiter]) {
            const b = await button.boundingBox();
            assert.ok(b.height >= 44 && b.width >= 44, `${name} ${id}: target ${b.width}x${b.height}`);
          }
        }

        // balance and balloon: digits in the language's form, and open or closed read out
        const zu = page.locator("#stahlwolle-zu .versuch");
        await page.reload();
        await zu.locator(".v-ziffern").waitFor();
        assert.equal((await zu.locator(".v-ziffern").textContent()).trim(), lang === "de" ? "121,5 g" : "121.5 g", name);
        assert.equal(await zu.locator(".v-ballon").count(), 1, `${name}: balloon`);
        const gelesen = await zu.locator(".versuch-nur-vorlesen").textContent();
        assert.match(gelesen, lang === "de" ? /121,5 g.*schlaff/ : /121\.5 g.*limp/, name);
        const offen = page.locator("#stahlwolle-offen .versuch");
        assert.equal(await offen.locator(".v-ballon").count(), 0, `${name}: open`);
        assert.match(await offen.locator(".versuch-nur-vorlesen").textContent(), lang === "de" ? /offen/ : /open/, name);

        // every text of every drawing lies inside its picture
        const outside = await page.locator(".versuch-bild").evaluateAll((svgs) =>
          svgs.flatMap((svg) => {
            const r = svg.getBoundingClientRect();
            return [...svg.querySelectorAll("text")]
              .filter(
                (t) => t.getBoundingClientRect().left < r.left - 1 || t.getBoundingClientRect().right > r.right + 1,
              )
              .map((t) => t.textContent);
          }),
        );
        assert.deepEqual(outside, [], `${name}: texts inside`);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          `${name}: width`,
        );

        await page.reload();
        const bubbles = page.locator("#erhitzen .versuch");
        for (let n = 0; n < 3; n++) await bubbles.locator(".versuch-weiter").click();
        const animation = await bubbles
          .locator(".v-blasen circle")
          .first()
          .evaluate((e) => getComputedStyle(e).animationName);
        assert.equal(animation === "none", reducedMotion === "reduce", `${name}: motion ${animation}`);

        await page.addScriptTag({ path: axe });
        const found = await page.evaluate(async () =>
          (await window.axe.run("#demo")).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        );
        assert.deepEqual(found, [], `${name}: axe`);
        runs++;
        await context.close();
      }

await browser.close();
assert.deepEqual(errors, []);
console.log(`ok: ${runs} combinations`);
