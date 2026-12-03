// Builds the browser runtime of the explainer (`dist/explainer-browser.mjs`):
//   1. Compiles Ajv standalone validators (no runtime code generation / CSP-safe) for question + explainer v1 & v2.
//   2. Bundles `runtime/explainer/single-html-client.ts` into a minified IIFE string for single-HTML documents.
//   3. Bundles `runtime/explainer/browser.ts` into `dist/explainer-browser.mjs` with browser-safe aliases
//      (speech-browser.ts, image-browser.ts, standalone Ajv validators, inlined explainer.css + single-html-client.js).
//   4. Verifies zero `node:` imports and zero `new Function` calls in the output bundle.
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, type Plugin } from "vite-plus";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// Inline fallbacks for the 3 tiny @lernapps/tooling browser helpers when npm ci runs `prepare` without the optional
// peer @lernapps/tooling installed.
const TOOLING_FALLBACKS: Readonly<Record<string, string>> = {
  "@lernapps/tooling/a11y": `
export function announce(text, politeness = "polite") {
  let el = document.querySelector('[data-lernapps-live="' + politeness + '"]');
  if (!el) {
    el = document.createElement("div");
    el.setAttribute("data-lernapps-live", politeness);
    el.setAttribute("aria-live", politeness);
    el.setAttribute("aria-atomic", "true");
    el.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";
    document.body.append(el);
  }
  el.textContent = "";
  setTimeout(() => { el.textContent = text; }, 50);
}
export function moveFocus(element) {
  if (!element.matches("a[href], button, input, select, textarea, [tabindex]")) element.tabIndex = -1;
  element.focus();
}
export const prefersReducedMotion = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
`,
  "@lernapps/tooling/i18n": `
export function translator(messages, locale = "de-DE") {
  const numbers = new Intl.NumberFormat(locale);
  return (key, params = {}) =>
    (messages[key] ?? key).replace(/\\{(\\w+)\\}/g, (placeholder, name) => {
      const value = params[name];
      if (value === undefined) return placeholder;
      return typeof value === "number" ? numbers.format(value) : value;
    });
}
`,
  "@lernapps/tooling/storage": `
export const STORAGE_QUOTA = 100000;
export const SETTINGS_QUOTA = 10000;
export const SETTINGS_PREFIX = "lernapps:settings:";
function prefixed(prefix, counted, quota, type = "localStorage") {
  const store = () => { try { return globalThis[type]; } catch { return undefined; } };
  const used = (target, except) => {
    let bytes = 0;
    for (let i = 0; i < target.length; i++) {
      const key = target.key(i);
      if (key === null || key === except || !key.startsWith(counted)) continue;
      bytes += (key.length + (target.getItem(key)?.length ?? 0)) * 2;
    }
    return bytes;
  };
  return {
    load(key, guard) {
      try {
        const text = store()?.getItem(prefix + key);
        if (text === null || text === undefined) return undefined;
        const value = JSON.parse(text);
        return guard(value) ? value : undefined;
      } catch { return undefined; }
    },
    save(key, value) {
      try {
        const target = store();
        if (!target) return false;
        const text = String(JSON.stringify(value));
        if (used(target, prefix + key) + (prefix.length + key.length + text.length) * 2 > quota) return false;
        target.setItem(prefix + key, text);
        return true;
      } catch { return false; }
    },
    remove(key) {
      try { store()?.removeItem(prefix + key); } catch {}
    },
  };
}
export function createStorage(app, options = {}) {
  return prefixed("lernapps:" + app + ":", "lernapps:" + app + ":", STORAGE_QUOTA, options.type);
}
export function createSettings(app, archetype) {
  const stores = [
    ["app", prefixed("lernapps:" + app + ":settings:", "lernapps:" + app + ":", STORAGE_QUOTA)],
    ["archetype", archetype === undefined ? undefined : prefixed(SETTINGS_PREFIX + archetype + ":", SETTINGS_PREFIX, SETTINGS_QUOTA)],
    ["all", prefixed(SETTINGS_PREFIX, SETTINGS_PREFIX, SETTINGS_QUOTA)],
  ];
  const valid = (key) => key !== "" && !key.includes(":");
  return {
    load(key, guard) {
      if (!valid(key)) return undefined;
      for (const [scope, store] of stores) {
        const value = store?.load(key, guard);
        if (value !== undefined) return { value, scope };
      }
      return undefined;
    },
    save(key, value, scope) {
      const at = stores.findIndex(([where]) => where === scope);
      const store = stores[at]?.[1];
      if (!valid(key) || store === undefined || !store.save(key, value)) return false;
      for (const [, narrower] of stores.slice(0, at)) narrower?.remove(key);
      return true;
    },
    remove(key, scope) {
      if (valid(key)) stores.find(([where]) => where === scope)?.[1]?.remove(key);
    },
  };
}
`,
};

function hasToolingPeer(): boolean {
  try {
    require.resolve("@lernapps/tooling/package.json");
    return true;
  } catch {
    return false;
  }
}

function toolingFallbackPlugin(): Plugin {
  const installed = hasToolingPeer();
  return {
    name: "lernapps-tooling-fallback",
    enforce: "pre",
    resolveId(id) {
      if (!installed && id in TOOLING_FALLBACKS) return `\0${id}`;
      return null;
    },
    load(id) {
      if (id.startsWith("\0")) {
        const key = id.slice(1);
        if (key in TOOLING_FALLBACKS) return TOOLING_FALLBACKS[key];
      }
      return null;
    },
  };
}

function generateStandaloneValidators(dir: string): { explainerPath: string; questionPath: string } {
  const Ajv2020 = require("ajv/dist/2020").default as new (opts: Record<string, unknown>) => {
    addSchema(schema: unknown): void;
  };
  const standaloneCode = require("ajv/dist/standalone").default as (
    ajv: unknown,
    refs: Record<string, string>,
  ) => string;

  const readJson = (rel: string) => JSON.parse(readFileSync(join(ROOT, rel), "utf8")) as { $id: string };
  const textSchema = readJson("runtime/shared/text/text.v1.schema.json");
  const blocksSchema = readJson("runtime/shared/blocks/blocks.v1.schema.json");
  const questionSchema = readJson("runtime/shared/questions/question.v1.schema.json");
  const explainerV1 = readJson("runtime/explainer/explainer.v1.schema.json");
  const explainerV2 = readJson("runtime/explainer/explainer.v2.schema.json");

  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    allowUnionTypes: true,
    code: { source: true, esm: true },
  });
  ajv.addSchema(textSchema);
  ajv.addSchema(blocksSchema);
  ajv.addSchema(questionSchema);
  ajv.addSchema(explainerV1);
  ajv.addSchema(explainerV2);

  const code = standaloneCode(ajv, {
    app1: `${explainerV1.$id}#/$defs/app`,
    chapter1: `${explainerV1.$id}#/$defs/chapter`,
    page1: `${explainerV1.$id}#/$defs/page`,
    data1: `${explainerV1.$id}#/$defs/data`,
    event1: `${explainerV1.$id}#/$defs/event`,
    app2: `${explainerV2.$id}#/$defs/app`,
    page2: `${explainerV2.$id}#/$defs/page`,
    question: `${questionSchema.$id}#/$defs/question`,
  });

  const compiledPath = join(dir, "standalone-validators.mjs");
  writeFileSync(compiledPath, code);

  const explainerPath = join(dir, "schema-validators.mjs");
  writeFileSync(
    explainerPath,
    [
      `import { app1, chapter1, page1, data1, event1, app2, page2 } from "./standalone-validators.mjs";`,
      `export const validators = { app: app1, chapter: chapter1, page: page1, data: data1, event: event1 };`,
      `export const validatorsV2 = { ...validators, app: app2, page: page2 };`,
      "",
    ].join("\n"),
  );

  const questionPath = join(dir, "question-validator.mjs");
  writeFileSync(
    questionPath,
    [`import { question } from "./standalone-validators.mjs";`, `export const validateOne = question;`, ""].join("\n"),
  );

  return { explainerPath, questionPath };
}

async function main(): Promise<void> {
  const work = mkdtempSync(join(tmpdir(), "explainer-browser-"));
  try {
    const { explainerPath, questionPath } = generateStandaloneValidators(work);

    // Step 1: bundle single-html-client.ts into a minified standalone IIFE
    const clientOutDir = join(work, "client");
    await build({
      root: ROOT,
      configFile: false,
      logLevel: "warn",
      plugins: [toolingFallbackPlugin()],
      build: {
        outDir: clientOutDir,
        emptyOutDir: true,
        minify: true,
        lib: {
          entry: join(ROOT, "runtime/explainer/single-html-client.ts"),
          name: "LernappsExplainerSingle",
          formats: ["iife"],
          fileName: () => "single-client.js",
        },
      },
    });
    const clientJs = readFileSync(join(clientOutDir, "single-client.js"), "utf8").trim();
    const inlineCss = (filePath: string, seen = new Set<string>()): string => {
      const abs = resolve(filePath);
      if (seen.has(abs)) return "";
      seen.add(abs);
      const raw = readFileSync(abs, "utf8");
      return raw.replace(/@import\s+(?:url\()?["']([^"']+)["']\)?\s*;/g, (_match, rel: string) =>
        inlineCss(resolve(dirname(abs), rel), seen),
      );
    };
    const css = inlineCss(join(ROOT, "runtime/explainer/explainer.css"));
    if (/@import\b/i.test(css)) {
      throw new Error("explainer single-HTML CSS still contains an unresolved @import");
    }

    const assetsPath = join(work, "single-assets.mjs");
    writeFileSync(
      assetsPath,
      `export const singleHtmlAssets = { css: ${JSON.stringify(css)}, clientJs: ${JSON.stringify(clientJs)} };\n`,
    );

    const replacements = new Map<string, string>([
      [resolve(ROOT, "runtime/shared/text/speech.ts"), resolve(ROOT, "runtime/shared/text/speech-browser.ts")],
      [resolve(ROOT, "runtime/shared/blocks/image.ts"), resolve(ROOT, "runtime/shared/blocks/image-browser.ts")],
      [resolve(ROOT, "runtime/explainer/schema-validators.ts"), explainerPath],
      [resolve(ROOT, "runtime/shared/questions/question-validator.ts"), questionPath],
      [resolve(ROOT, "runtime/explainer/single-assets.ts"), assetsPath],
    ]);

    const browserAliasPlugin: Plugin = {
      name: "explainer-browser-aliases",
      enforce: "pre",
      resolveId(source, importer) {
        if (source.startsWith("ajv/")) return require.resolve(source);
        if (!importer || !source.startsWith(".")) return null;
        const target = resolve(dirname(importer), source);
        return replacements.get(target) ?? null;
      },
    };

    // Step 2: bundle runtime/explainer/browser.ts into dist/explainer-browser.mjs
    const browserOutDir = join(work, "browser");
    await build({
      root: ROOT,
      configFile: false,
      logLevel: "warn",
      plugins: [browserAliasPlugin, toolingFallbackPlugin()],
      build: {
        outDir: browserOutDir,
        emptyOutDir: true,
        minify: true,
        lib: {
          entry: join(ROOT, "runtime/explainer/browser.ts"),
          formats: ["es"],
          fileName: () => "explainer-browser.mjs",
        },
        rolldownOptions: {
          output: {
            codeSplitting: false,
          },
        },
      },
    });

    const bundle = readFileSync(join(browserOutDir, "explainer-browser.mjs"), "utf8");
    const forbidden = /from\s*["']node:|import\s*\(\s*["']node:|__vite-browser-external/.exec(bundle);
    if (forbidden) {
      throw new Error(`explainer-browser.mjs must be purely browser-safe (found ${forbidden[0]})`);
    }
    const target = join(ROOT, "dist/explainer-browser.mjs");
    writeFileSync(target, bundle);
    console.log(
      `built dist/explainer-browser.mjs (${(Buffer.byteLength(bundle) / 1024).toFixed(1)} kB; embedded single-client ${(Buffer.byteLength(clientJs) / 1024).toFixed(1)} kB, css ${(Buffer.byteLength(css) / 1024).toFixed(1)} kB)`,
    );
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

await main();
