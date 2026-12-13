// The text files of an explainer (dec-annotated-text-file): src/texts/<name>.md with its credit in the front matter, named
// by a component's text prop or nojs as { file: <name> }.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, test } from "vite-plus/test";
import { Problems } from "../runtime/shared/content-core.ts";
import { creditLine, readTextFile } from "../runtime/explainer/text-file.ts";
import { isTextRef, resolveText, textFileNames } from "../runtime/explainer/components/props.ts";
import { ContentError, loadSite } from "../runtime/explainer/load.ts";

const FABLE = `---
title: La Cigale et la Fourmi
author: Jean de La Fontaine
year: 1668
source: https://fr.wikisource.org/wiki/La_Cigale_et_la_Fourmi
licence: gemeinfrei
---

La Cigale, ayant chanté
Tout l’été,

Se trouva fort dépourvue
`;

const read = (source: string) => {
  const problems = new Problems();
  return { file: readTextFile(source, "src/texts/a.md", problems), problems: problems.lines };
};

describe("reading a text file", () => {
  test("the front matter is the credit, the rest is the text without blank lines around it", () => {
    const { file, problems } = read(FABLE);
    expect(problems).toEqual([]);
    expect(file).toEqual({
      title: "La Cigale et la Fourmi",
      author: "Jean de La Fontaine",
      year: "1668",
      source: "https://fr.wikisource.org/wiki/La_Cigale_et_la_Fourmi",
      licence: "gemeinfrei",
      body: "La Cigale, ayant chanté\nTout l’été,\n\nSe trouva fort dépourvue",
    });
  });

  test("source and licence are required, the licence is one SPDX identifier, CC BY asks for the author", () => {
    expect(read("La Cigale\n").problems).toEqual([expect.stringContaining("starts with front matter")]);
    expect(read("---\nlicence: CC0-1.0\n---\nText\n").problems).toEqual([expect.stringContaining("source is missing")]);
    expect(read("---\nsource: x\n---\nText\n").problems).toEqual([expect.stringContaining("licence is missing")]);
    expect(read("---\nsource: x\nlicence: Max Muster, CC BY-SA 4.0\n---\nText\n").problems).toEqual([
      expect.stringContaining("is no SPDX identifier"),
    ]);
    expect(read("---\nsource: x\nlicence: CC-BY-4.0\n---\nText\n").problems).toEqual([
      expect.stringContaining("asks for the author's name"),
    ]);
    expect(read("---\nsource: x\nlicence: CC-BY-4.0\nauthor: A\n---\nText\n").problems).toEqual([]);
  });

  test("an unknown field, a text that is empty and a front matter that is no YAML are problems", () => {
    expect(read("---\nsource: x\nlicence: MIT\nnote: y\n---\nText\n").problems).toEqual([
      expect.stringContaining("no field note"),
    ]);
    expect(read("---\nsource: x\nlicence: MIT\n---\n\n").problems).toEqual([expect.stringContaining("is empty")]);
    expect(read("---\nsource: [x\n---\nText\n").problems).toEqual([expect.stringContaining("no YAML")]);
  });

  test("the credit as one line, in German and in English", () => {
    const { file } = read(FABLE);
    if (file === undefined) throw new Error("a file");
    expect(creditLine(file, "de")).toBe(
      "Jean de La Fontaine, La Cigale et la Fourmi (1668). Quelle: https://fr.wikisource.org/wiki/La_Cigale_et_la_Fourmi. Lizenz: gemeinfrei.",
    );
    expect(creditLine(file, "en")).toContain("Source: ");
    expect(creditLine(file, "fr")).toContain("Licence: gemeinfrei");
  });
});

describe("a reference to a text file", () => {
  const { file } = read(FABLE);
  if (file === undefined) throw new Error("a file");
  const files = new Map([["fable", file]]);
  const resolve = (value: unknown, fallback: "text" | "markdown" | "credit" = "text", languages = ["de"]) => {
    const problems: { path: readonly (string | number)[]; message: string }[] = [];
    return { value: resolveText(value, files, languages, fallback, [], problems), problems };
  };

  test("is a map of file and as, found at any depth", () => {
    expect(isTextRef({ file: "fable" })).toBe(true);
    expect(isTextRef({ file: "fable", as: "credit" })).toBe(true);
    expect(isTextRef({ file: "fable", other: 1 })).toBe(false);
    expect(isTextRef("fable")).toBe(false);
    expect(textFileNames({ a: [{ b: { file: "x" } }], c: { de: { file: "y", as: "credit" } } })).toEqual(["x", "y"]);
  });

  test("gives the text, the text as Markdown with its line breaks, or its credit in each language of the app", () => {
    expect(resolve({ file: "fable" }).value).toBe(file.body);
    expect(resolve({ file: "fable" }, "markdown").value).toBe(
      "La Cigale, ayant chanté  \nTout l’été,\n\nSe trouva fort dépourvue",
    );
    expect(resolve({ file: "fable", as: "credit" }).value).toContain("Quelle: ");
    expect(resolve({ file: "fable", as: "credit" }, "text", ["de", "en"]).value).toEqual({
      de: expect.stringContaining("Quelle: "),
      en: expect.stringContaining("Source: "),
    });
  });

  test("stands in a language map too, and is left alone with a problem where the file is missing", () => {
    expect(resolve({ de: { file: "fable" }, en: "own" }).value).toEqual({ de: file.body, en: "own" });
    const missing = resolve({ file: "nope" });
    expect(missing.value).toEqual({ file: "nope" });
    expect(missing.problems).toEqual([
      expect.objectContaining({ message: expect.stringContaining("src/texts/nope.md") }),
    ]);
    expect(resolve({ file: "fable", as: "pdf" }).problems).toEqual([
      expect.objectContaining({ message: expect.stringContaining("give text, markdown, credit") }),
    ]);
  });
});

describe("text files in the French example", () => {
  const roots: string[] = [];
  afterAll(() => {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  });
  const here = import.meta.dirname;

  /** The French example with one change: the file `change` of src/ gets `transform` of its text, or is removed. */
  function app(change?: string, transform?: (text: string) => string | undefined): string {
    const root = mkdtempSync(join(here, ".annotated-text-app-"));
    roots.push(root);
    cpSync(join(here, "../explainer/examples/franzoesisch/src"), join(root, "src"), { recursive: true });
    if (change !== undefined && transform !== undefined) {
      const path = join(root, "src", change);
      const next = transform(readFileSync(path, "utf8"));
      if (next === undefined) rmSync(path);
      else writeFileSync(path, next);
    }
    return root;
  }
  const problemsOf = (root: string): readonly string[] => {
    try {
      loadSite(root);
    } catch (error) {
      if (error instanceof ContentError) return error.problems;
      throw error;
    }
    return [];
  };

  test("the example reads its fable from src/texts/la-cigale.md, with its credit", () => {
    expect(problemsOf(app())).toEqual([]);
  });

  test("a file that is missing, a file that nothing names and a front matter without a licence are problems", () => {
    expect(problemsOf(app("texts/la-cigale.md", () => undefined))).toEqual(
      expect.arrayContaining([expect.stringContaining("src/texts/la-cigale.md does not exist")]),
    );
    expect(
      problemsOf(
        app("bonjour/la-cigale.yaml", (text) =>
          text.replaceAll("{ file: la-cigale, as: credit }", "x").replaceAll("{ file: la-cigale }", "x"),
        ),
      ),
    ).toEqual(expect.arrayContaining([expect.stringContaining("never used")]));
    expect(problemsOf(app("texts/la-cigale.md", (text) => text.replace("licence: gemeinfrei\n", "")))).toEqual([
      expect.stringContaining("licence is missing"),
    ]);
  });
});
