// The example app of the annotated text building block (the page la-cigale of explainer/examples/franzoesisch, dec-annotated-text): its
// content loads, each marking exercise's passages are in the text (the build fails otherwise), its pages are complete
// without JavaScript, and its build reports the size of the building block within its budget.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, test } from "vite-plus/test";
import { build as viteBuild } from "vite-plus";
import { ANNOTATED_TEXT_BUDGET } from "../runtime/explainer/components/annotated-text-build.ts";
import { ContentError, loadSite } from "../runtime/explainer/load.ts";
import { renderPage } from "../runtime/explainer/render.ts";
import { routes } from "../runtime/explainer/routes.ts";
import { explainer } from "../runtime/explainer/plugin.ts";

const here = import.meta.dirname;
const EXAMPLE = join(here, "../explainer/examples/franzoesisch/src");
const MARKING = "src/bonjour/la-cigale.yaml";

/** The example, with the text of a page changed by `change` (nothing: as it is). */
function app(from?: string, to?: string): string {
  const root = mkdtempSync(join(here, ".annotated-text-app-"));
  cpSync(EXAMPLE, join(root, "src"), { recursive: true });
  // inside test/, so that the components' import of the runtime by its package name resolves from this repository
  if (from !== undefined && to !== undefined) {
    const page = readFileSync(join(root, MARKING), "utf8");
    if (!page.includes(from)) throw new Error(`the page has no "${from}"`);
    writeFileSync(join(root, MARKING), page.replace(from, to));
  }
  return root;
}

const roots: string[] = [];
afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});
const fresh = (from?: string, to?: string) => {
  const root = app(from, to);
  roots.push(root);
  return root;
};

const problemsOf = (root: string): readonly string[] => {
  try {
    loadSite(root);
  } catch (error) {
    if (error instanceof ContentError) return error.problems;
    throw error;
  }
  return [];
};

const body = (root: string, path: string): string => {
  const site = loadSite(root);
  const route = routes(site).find((candidate) => candidate.path === path);
  if (route === undefined) throw new Error(`no page ${path}`);
  return renderPage(site, route).body;
};

/** The build of an app in `root`: its messages, or the error it stops with. */
async function buildApp(root: string): Promise<string[]> {
  writeFileSync(
    join(root, "index.html"),
    `<!doctype html>\n<html lang="de">\n  <head>\n    <meta charset="utf-8" />\n    <script type="module" src="/src/main.ts"></script>\n  </head>\n  <body>\n    <!-- explainer -->\n  </body>\n</html>\n`,
  );
  writeFileSync(join(root, "src/main.ts"), `document.documentElement.dataset["js"] = "on";\n`);
  const info: string[] = [];
  await viteBuild({
    root,
    base: "./",
    logLevel: "silent",
    configFile: false,
    plugins: [explainer()],
    build: { write: false, rollupOptions: { onLog: (_level, log) => void info.push(log.message) } },
  });
  return info;
}

describe("the example app of the annotated text", () => {
  test("loads without a problem", () => {
    expect(problemsOf(fresh())).toEqual([]);
  });

  test("a passage that is not in the text, or occurs twice, stops the build with the task and the passage", async () => {
    await expect(buildApp(fresh("- dansez maintenant", "- dansez demain"))).rejects.toThrow(
      "task 2: the passage “dansez demain” is not in the text",
    );
    await expect(buildApp(fresh("- dansez maintenant", "- La"))).rejects.toThrow("occurs more than once in the text");
  });

  test("the page has the fable without JavaScript, each line a line of the text", () => {
    const html = body(fresh(), "bonjour/la-cigale/");
    expect(html).toContain("La Cigale, ayant chanté");
    expect(html).toContain("Eh bien ! dansez maintenant.");
  });

  test("the marking exercise shows its task and the text without JavaScript", () => {
    const html = body(fresh(), "bonjour/la-cigale/");
    expect(html).toContain("Markiere die Stelle, die sagt, was die Grille im Sommer gemacht hat.");
    expect(html).toContain("Se trouva fort dépourvue");
  });
});

describe("the example app's build", { timeout: 180_000 }, () => {
  test("builds, and the build reports the building block's size within its budget", async () => {
    const info = await buildApp(fresh());
    const line = info.find((one) => one.includes("the annotated text building block"));
    expect(line).toMatch(/is [\d.]+ kB gzipped, of its budget of 20 kB/);
    const kb = Number(/is ([\d.]+) kB/.exec(line ?? "")?.[1]);
    expect(kb).toBeGreaterThan(1);
    expect(kb * 1000).toBeLessThan(ANNOTATED_TEXT_BUDGET);
  });
});
