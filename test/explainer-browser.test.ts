// Tests for @lernapps/app-templates/explainer/browser (in-memory FileSource, validation and single-HTML bundling,
// including verification of the built dist/explainer-browser.mjs bundle).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { bundleSingleHtml, checkAndBundle, loadAndCheck, memoryFiles } from "../runtime/explainer/browser.ts";

const SVG_SIZELESS =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50"/></svg>';

function validFiles(): Map<string, string | Uint8Array> {
  return new Map<string, string | Uint8Array>([
    [
      "src/app.yaml",
      [
        "title: Bruchrechnen kompakt",
        "intro: Brüche sicher verstehen und üben.",
        "languages: [de]",
        "chapters: [grundlagen]",
      ].join("\n"),
    ],
    [
      "src/grundlagen/chapter.yaml",
      [
        "title: Grundlagen",
        "pages: [einstieg]",
        "selfAssessment:",
        "  pages:",
        "    - exercises: [/grundlagen/einstieg/#bruch-wahl, /grundlagen/einstieg/#anteil-rechnen]",
      ].join("\n"),
    ],
    [
      "src/grundlagen/einstieg.yaml",
      [
        "title: Was ist ein Bruch?",
        "description: Zähler und Nenner erkennen und Anteile berechnen.",
        "blocks:",
        "  - type: section",
        "    id: erklaerung",
        "    title: Erklärung",
        "    blocks:",
        "      - type: text",
        '        text: "Ein Bruch wie $\\\\frac{3}{4}$ teilt ein Ganzes in 4 gleiche Teile."',
        "      - type: figure",
        "        image: images/streifen.svg",
        "        alt: Ein Rechteck als Bruchmodell.",
        "        caption: Vier gleich große Teile.",
        "        source: eigene Zeichnung",
        "        licence: CC-BY-4.0",
        "  - type: section",
        "    id: uebung",
        "    title: Übung",
        "    blocks:",
        "      - type: single-choice",
        "        id: bruch-wahl",
        '        text: "Was gibt bei $\\\\frac{3}{4}$ der Nenner an?"',
        "        options:",
        "          - text: In wie viele gleich große Teile das Ganze geteilt wird",
        "            correct: true",
        "            info: Der Nenner steht unten und nennt die Anzahl der Teile.",
        "          - text: Wie viele Teile genommen werden",
        "            correct: false",
        "            info: Das zeigt der Zähler oben.",
        "        explanation: Der Nenner steht unten, der Zähler steht oben.",
        "      - type: generated",
        "        id: anteil-rechnen",
        "        given:",
        "          n: { int: [2, 8] }",
        "          k: { int: [1, 5] }",
        "        task:",
        '          text: "Wie viel ist {{k}} mal {{n}}?"',
        '        answer: { value: "k * n", compare: { number: {} } }',
        "        mistakes:",
        '          - value: "k + n"',
        '            message: "Hier wird multipliziert, nicht addiert."',
      ].join("\n"),
    ],
    ["src/images/streifen.svg", SVG_SIZELESS],
  ]);
}

describe("memoryFiles", () => {
  it("lists sorted entries and detects virtual directories", () => {
    const fs = memoryFiles(validFiles());
    expect(fs.exists("src/app.yaml")).toBe(true);
    expect(fs.isDirectory("src")).toBe(true);
    expect(fs.isDirectory("src/app.yaml")).toBe(false);
    expect(fs.entries("src")).toEqual(["app.yaml", "grundlagen", "images"]);
    expect(fs.entries("src/grundlagen")).toEqual(["chapter.yaml", "einstieg.yaml"]);
    expect(fs.readText("src/images/streifen.svg")).toBe(SVG_SIZELESS);
  });
});

describe("explainer browser runtime (source)", () => {
  it("validates a multi-block explainer and bundles a self-contained single HTML", () => {
    const files = validFiles();
    const result = checkAndBundle(files, {
      seeds: 20,
      singleHtml: { assets: { css: "body{margin:0}", clientJs: "window.__ok=1;" } },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.site.chapters).toHaveLength(1);
    expect(result.html).toContain("<!DOCTYPE html>");
    expect(result.html).toContain('data-single-html="true"');
    expect(result.html).toContain("connect-src 'none'");
    expect(result.html).toContain("data:image/svg+xml;base64,");
    expect(result.html).toContain('id="explainer-single-pages"');
    expect(result.html).toContain("body{margin:0}");
    expect(result.html).toContain("window.__ok=1;");
    // Check that all routes (start, content page, self-assessment, media) are bundled in JSON
    const jsonMatch = /<script type="application\/json" id="explainer-single-pages">([\s\S]*?)<\/script>/.exec(
      result.html,
    );
    expect(jsonMatch).not.toBeNull();
    const pages = JSON.parse(jsonMatch![1]!) as Record<string, { title: string; body: string }>;
    expect(Object.keys(pages)).toContain("");
    expect(Object.keys(pages)).toContain("grundlagen/einstieg/");
    expect(Object.keys(pages)).toContain("einschaetzung/");
    expect(pages["grundlagen/einstieg/"]!.body).toContain("<math");
    expect(pages["grundlagen/einstieg/"]!.body).toContain("data:image/svg+xml;base64,");
  });

  it("reports schema and content problems with file and line", () => {
    const files = validFiles();
    files.delete("src/images/streifen.svg");
    const result = loadAndCheck(files, { seeds: 5 });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.problems.some((line) => line.includes("images/streifen.svg"))).toBe(true);
  });

  it("rejects custom Vue components with a clear browser-player message", () => {
    const files = validFiles();
    files.set("src/components/Demo.vue", "<script setup lang='ts'></script><template><div/></template>");
    const result = loadAndCheck(files, { seeds: 5 });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.problems.some((line) => line.includes("src/components/"))).toBe(true);
  });

  it("escapes </script> safely inside bundled page content", () => {
    const files = validFiles();
    const loaded = loadAndCheck(files, { seeds: 5 });
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    const html = bundleSingleHtml(loaded.site, files, {
      assets: { css: "</style>body{}", clientJs: "const s = '</script>';" },
    });
    expect(html).toContain("const s = '<\\/script>';");
    expect(html).not.toContain("const s = '</script>';");
    expect(html).not.toContain("</style>body{}");
  });
});

describe("built dist/explainer-browser.mjs", () => {
  const distFile = join(process.cwd(), "dist/explainer-browser.mjs");

  it("exists, contains no Node built-ins, and produces a working single HTML with real CSS & client JS", async () => {
    expect(existsSync(distFile)).toBe(true);
    const code = readFileSync(distFile, "utf8");
    expect(code).not.toMatch(/from\s*["']node:/);
    expect(code).not.toContain("__vite-browser-external");

    const mod = (await import(distFile)) as typeof import("../runtime/explainer/browser.ts");
    const result = mod.checkAndBundle(validFiles(), { seeds: 10 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.html).toContain(".explainer");
    expect(result.html).toContain(".question-feedback");
    expect(result.html).not.toMatch(/<style>[\s\S]*@import\b/);
    expect(result.html).toContain("explainer-single-root");
    expect(result.html.length).toBeGreaterThan(200_000);
  });
});
