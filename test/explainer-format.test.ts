// The formats of an explainer's content. Format 1 (explainer.v1.schema.json) is an app.yaml without `format`, and
// stays as it was: no strand, no competencies, no page list. Format 2 (explainer.v2.schema.json, `format: 2`) places
// the app on the learning map of the catalog: src/app.yaml names the app's strand (<subject>/<strand>, or none) or,
// for a unit app across the strands of a subject, the subject; each page the competencies it practises (required with
// a strand or a subject, not allowed with none), and the build writes
// lernapps-pages.json at the root of the bundle, the list of the pages for the catalog. A recap page (recap:
// <subject>/<competency>, or a list of several) repeats competencies the app does not practise instead: no exercise, a
// notice with a link to the learning map for each at its top, marked in the contents, left out of the self-assessment. Each broken case fails with
// exactly one problem line.
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { build } from "vite-plus";
import { check, ContentError, loadSite } from "../runtime/explainer/load.ts";
import { assessments } from "../runtime/explainer/assessment.ts";
import { renderPage } from "../runtime/explainer/render.ts";
import { routes } from "../runtime/explainer/routes.ts";
import { tutorPage } from "../runtime/explainer/tutorpage.ts";
import { explainer } from "../runtime/explainer/plugin.ts";
import { PAGE_LIST } from "../runtime/explainer/page-list.ts";
import { BLOCK_DEFINITIONS } from "../runtime/explainer/schema.ts";
import { QUESTION_BRANCH } from "../runtime/shared/questions/validate.ts";
import explainerSchemaV1 from "../runtime/explainer/explainer.v1.schema.json" with { type: "json" };

const FIXTURE = join(import.meta.dirname, "fixtures/explainer-broken");

/** A copy of the valid fixture (format 1, two pages, German and English) as an app. */
function app(): string {
  const root = mkdtempSync(join(tmpdir(), "explainer-format-"));
  cpSync(FIXTURE, join(root, "src"), { recursive: true });
  writeFileSync(
    join(root, "index.html"),
    `<!doctype html>\n<html lang="de">\n  <head>\n    <meta charset="utf-8" />\n    <script type="module" src="/src/main.ts"></script>\n  </head>\n  <body>\n    <!-- explainer -->\n  </body>\n</html>\n`,
  );
  writeFileSync(join(root, "src/main.ts"), `document.documentElement.dataset["js"] = "on";\n`);
  return root;
}

/** Replaces `from` by `to` in the app's file `file` (from src/); `from` must be there. */
function edit(root: string, file: string, from: string, to: string): void {
  const path = join(root, "src", file);
  const text = readFileSync(path, "utf8");
  if (!text.includes(from)) throw new Error(`${file} has no ${JSON.stringify(from)}`);
  writeFileSync(path, text.replace(from, to));
}

const TITLE = "title: { de: Kaputt, en: Broken }";

/** The fixture in format 2 with the strand `strand`; with a strand other than none each page names competencies. */
function v2(strand = "mathematik/stochastik"): string {
  const root = app();
  edit(root, "app.yaml", TITLE, `format: 2\nstrand: ${strand}\n${TITLE}`);
  if (strand !== "none") {
    edit(
      root,
      "kapitel/eins.yaml",
      "title: { de: Eins, en: One }",
      "title: { de: Eins, en: One }\ncompetencies: [laplace]",
    );
    edit(
      root,
      "kapitel/zwei.yaml",
      "title: { de: Zwei, en: Two }",
      "title: { de: Zwei, en: Two }\ncompetencies: [laplace, baumdiagramm]",
    );
  }
  return root;
}

/** The fixture in format 2 as a unit app: subject: franzoesisch instead of a strand, competencies on each page. */
function unit(): string {
  const root = v2();
  edit(root, "app.yaml", "strand: mathematik/stochastik", "subject: franzoesisch");
  return root;
}

/** A recap page, src/kapitel/wdh.yaml, the last of the chapter: repeats physik/gewichtskraft-berechnen. */
const RECAP = [
  "title: { de: Gewichtskraft – kurz wiederholt, en: Weight – a short recap }",
  "recap: physik/gewichtskraft-berechnen",
  "blocks:",
  "  - type: section",
  "    id: gewichtskraft",
  "    title: { de: Gewichtskraft, en: Weight }",
  "    blocks:",
  "      - type: text",
  "        text: { de: Die Gewichtskraft ist $F_G = m \\cdot g$., en: The weight is $F_G = m \\cdot g$. }",
  "",
].join("\n");

/** `root` with the recap page RECAP (or `page`) as the chapter's last page. */
function withRecap(root: string, page = RECAP): string {
  writeFileSync(join(root, "src/kapitel/wdh.yaml"), page);
  edit(root, "kapitel/chapter.yaml", "pages: [eins, zwei]", "pages: [eins, zwei, wdh]");
  return root;
}

/** The generated exercise of the fixture (id `summe` by default), as a block of a section of the recap page; 9 lines. */
const exercise = (id = "summe") =>
  [
    "      - type: generated",
    `        id: ${id}`,
    "        given:",
    "          a: { int: [1, 9] }",
    "          b: { int: [1, 9] }",
    '        where: ["a != b"]',
    "        task:",
    '          text: { de: "Was ist {{a}} + {{b}}?", en: "What is {{a}} + {{b}}?" }',
    '        answer: { value: "a + b", compare: { number: { format: integer } } }',
    "",
  ].join("\n");
const EXERCISE = exercise();

/** The problem lines of the content, with few seeds: the property tests are not what this file tests. */
const problemsOf = (root: string) => check(root, 5).problems;

describe("format 1: an app.yaml without format", () => {
  test("is valid as before, and is format 1", () => {
    const result = check(app(), 5);
    expect(result.problems).toEqual([]);
    expect(result.format).toBe(1);
    expect(result.site?.app.strand).toBeUndefined();
  });

  test("names format 1 without directing readers to the raw schema file", () => {
    const root = app();
    edit(root, "app.yaml", TITLE, `${TITLE}\nfoo: 1`);
    const result = check(root, 5);
    const message = new ContentError(result.problems, result.format).message;
    expect(message).toContain("format 1");
    expect(message).not.toContain(".schema.json");
  });

  test.each([
    [
      "a strand",
      (root: string) => edit(root, "app.yaml", TITLE, `strand: mathematik/stochastik\n${TITLE}`),
      "src/app.yaml:1: strand: strand is a field of format 2; add format: 2 to src/app.yaml, with the app's strand or subject",
    ],
    [
      "a subject",
      (root: string) => edit(root, "app.yaml", TITLE, `subject: franzoesisch\n${TITLE}`),
      "src/app.yaml:1: subject: subject is a field of format 2; add format: 2 to src/app.yaml, with the app's strand or subject",
    ],
    [
      "a page with competencies",
      (root: string) =>
        edit(
          root,
          "kapitel/eins.yaml",
          "title: { de: Eins, en: One }",
          "competencies: [laplace]\ntitle: { de: Eins, en: One }",
        ),
      "src/kapitel/eins.yaml:1: competencies: competencies is a field of format 2; add format: 2 and the app's strand or subject to src/app.yaml, or remove it",
    ],
  ])("has no %s", (_name, breakIt, line) => {
    const root = app();
    breakIt(root);
    expect(problemsOf(root)).toEqual([line]);
  });
});

describe("format 2: format: 2 and the strand in app.yaml, competencies on the pages", () => {
  test("is valid with a strand and competencies on every page", () => {
    const result = check(v2(), 5);
    expect(result.problems).toEqual([]);
    expect(result.format).toBe(2);
    expect(result.site?.app.strand).toBe("mathematik/stochastik");
    expect(result.site?.chapters[0]?.pages.map((page) => page.competencies)).toEqual([
      ["laplace"],
      ["laplace", "baumdiagramm"],
    ]);
  });

  test("is valid with strand none and no competencies", () => {
    expect(problemsOf(v2("none"))).toEqual([]);
  });

  test("is valid with a subject instead of a strand and competencies on every page: a unit app", () => {
    const result = check(unit(), 5);
    expect(result.problems).toEqual([]);
    expect(result.site?.app.subject).toBe("franzoesisch");
    expect(result.site?.app.strand).toBeUndefined();
  });

  test("needs competencies on every page with a subject", () => {
    const root = unit();
    edit(root, "kapitel/zwei.yaml", "competencies: [laplace, baumdiagramm]\n", "");
    expect(problemsOf(root)).toEqual([
      "src/kapitel/zwei.yaml:1: competencies is missing; src/app.yaml names the subject franzoesisch, so each page names the competencies of its subject that it practises, e.g. competencies: [laplace]; a page that only repeats competencies the app does not practise says recap: <subject>/<competency>, or recap: [<subject>/<competency>, …] for several, instead",
    ]);
  });

  test("names format 2 without directing readers to the raw schema file", () => {
    const root = v2();
    edit(root, "app.yaml", "strand: mathematik/stochastik\n", "");
    const result = check(root, 5);
    expect(result.format).toBe(2);
    const message = new ContentError(result.problems, result.format).message;
    expect(message).toContain("format 2");
    expect(message).not.toContain(".schema.json");
  });

  const cases: [string, (root: string) => void, string][] = [
    [
      "a missing strand",
      (root) => edit(root, "app.yaml", "strand: mathematik/stochastik\n", ""),
      "src/app.yaml:1: strand or subject is missing; name either strand (one strand of the learning map, <subject>/<strand>, e.g. mathematik/stochastik, or none when the app is on no strand) or subject (a unit app across the strands of a subject whose learning map allows it, e.g. franzoesisch)",
    ],
    [
      "both strand and subject",
      (root) =>
        edit(root, "app.yaml", "strand: mathematik/stochastik", "strand: mathematik/stochastik\nsubject: mathematik"),
      "src/app.yaml:3: subject: name either strand (one strand of the learning map, <subject>/<strand>, e.g. mathematik/stochastik, or none when the app is on no strand) or subject (a unit app across the strands of a subject whose learning map allows it, e.g. franzoesisch), not both; remove one of them",
    ],
    [
      "a subject with a strand",
      (root) => edit(root, "app.yaml", "strand: mathematik/stochastik", "subject: franzoesisch/grammatik"),
      "src/app.yaml:2: subject: franzoesisch/grammatik is no subject; write the subject's id in the learning map, e.g. franzoesisch, without a strand",
    ],
    [
      "a strand without its subject",
      (root) => edit(root, "app.yaml", "strand: mathematik/stochastik", "strand: stochastik"),
      "src/app.yaml:2: strand: stochastik is no strand; write <subject>/<strand> with the ids of the learning map, e.g. mathematik/stochastik, or none",
    ],
    [
      "a strand in capitals",
      (root) => edit(root, "app.yaml", "strand: mathematik/stochastik", "strand: Mathematik/Stochastik"),
      "src/app.yaml:2: strand: Mathematik/Stochastik is no strand; write <subject>/<strand> with the ids of the learning map, e.g. mathematik/stochastik, or none",
    ],
    [
      "another format",
      (root) => edit(root, "app.yaml", "format: 2", "format: 3"),
      "src/app.yaml:1: format: 3 is not a format; write format: 2, or leave format out for format 1",
    ],
    [
      "a page without competencies while the app has a strand",
      (root) => edit(root, "kapitel/zwei.yaml", "competencies: [laplace, baumdiagramm]\n", ""),
      "src/kapitel/zwei.yaml:1: competencies is missing; src/app.yaml names the strand mathematik/stochastik, so each page names the competencies of its subject that it practises, e.g. competencies: [laplace]; a page that only repeats competencies the app does not practise says recap: <subject>/<competency>, or recap: [<subject>/<competency>, …] for several, instead",
    ],
    [
      "a page with competencies while the strand is none",
      (root) => {
        edit(root, "app.yaml", "strand: mathematik/stochastik", "strand: none");
        edit(root, "kapitel/eins.yaml", "competencies: [laplace]\n", "");
      },
      "src/kapitel/zwei.yaml:2: competencies: competencies is not allowed: src/app.yaml has strand: none, so the app is on no strand; remove it, or name the app's strand in src/app.yaml",
    ],
    [
      "an empty list of competencies",
      (root) => edit(root, "kapitel/eins.yaml", "competencies: [laplace]", "competencies: []"),
      "src/kapitel/eins.yaml:2: competencies: must not be empty",
    ],
    [
      "a competency that is no id",
      (root) => edit(root, "kapitel/eins.yaml", "competencies: [laplace]", "competencies: [Laplace-Formel]"),
      "src/kapitel/eins.yaml:2: competencies[0]: Laplace-Formel is no competency id; use the competency's id in the learning map: lower-case letters, digits and hyphens, e.g. laplace",
    ],
    [
      "a competency named twice",
      (root) => edit(root, "kapitel/eins.yaml", "competencies: [laplace]", "competencies: [laplace, laplace]"),
      "src/kapitel/eins.yaml:2: competencies: names a competency twice; name each competency once",
    ],
  ];

  test.each(cases)("fails with %s", (_name, breakIt, line) => {
    const root = v2();
    breakIt(root);
    expect(problemsOf(root)).toEqual([line]);
  });
});

/** RECAP repeating several competencies: physik/gewichtskraft-berechnen and physik/masse. */
const RECAP_SEVERAL = RECAP.replace(
  "recap: physik/gewichtskraft-berechnen",
  "recap: [physik/gewichtskraft-berechnen, physik/masse]",
);

describe("a recap page: recap: <subject>/<competency> instead of competencies", () => {
  test("is valid without an exercise, with a strand and with strand none", () => {
    const result = check(withRecap(v2()), 5);
    expect(result.problems).toEqual([]);
    const page = result.site?.chapters[0]?.pages[2];
    expect(page?.recap).toEqual(["physik/gewichtskraft-berechnen"]);
    expect(page?.competencies).toBeUndefined();
    expect(problemsOf(withRecap(v2("none")))).toEqual([]);
  });

  test("may repeat several competencies, as a list; a list of one is the same as one", () => {
    const result = check(withRecap(v2(), RECAP_SEVERAL), 5);
    expect(result.problems).toEqual([]);
    expect(result.site?.chapters[0]?.pages[2]?.recap).toEqual(["physik/gewichtskraft-berechnen", "physik/masse"]);
    expect(problemsOf(withRecap(v2("none"), RECAP_SEVERAL))).toEqual([]);
    const one = check(
      withRecap(
        v2(),
        RECAP.replace("recap: physik/gewichtskraft-berechnen", "recap: [physik/gewichtskraft-berechnen]"),
      ),
      5,
    );
    expect(one.problems).toEqual([]);
    expect(one.site?.chapters[0]?.pages[2]?.recap).toEqual(["physik/gewichtskraft-berechnen"]);
  });

  const cases: [string, (root: string) => void, string][] = [
    [
      "competencies and recap both",
      (root) => edit(root, "kapitel/wdh.yaml", "recap:", "competencies: [laplace]\nrecap:"),
      "src/kapitel/wdh.yaml:3: recap: a page has competencies or recap, never both: a page practises competencies of the app's strand or subject, a recap page only repeats competencies the app does not practise; remove one of them",
    ],
    [
      "a recap that is no <subject>/<competency>",
      (root) => edit(root, "kapitel/wdh.yaml", "recap: physik/gewichtskraft-berechnen", "recap: gewichtskraft"),
      "src/kapitel/wdh.yaml:2: recap: gewichtskraft is no competency of the learning map; write <subject>/<competency> with the ids of the learning map, e.g. physik/gewichtskraft-berechnen, or a list of several, e.g. [physik/kraft, physik/masse]",
    ],
    [
      "a list with an entry that is no <subject>/<competency>",
      (root) =>
        edit(root, "kapitel/wdh.yaml", "recap: physik/gewichtskraft-berechnen", "recap: [physik/masse, gewichtskraft]"),
      "src/kapitel/wdh.yaml:2: recap[1]: gewichtskraft is no competency of the learning map; write <subject>/<competency> with the ids of the learning map, e.g. physik/gewichtskraft-berechnen, or a list of several, e.g. [physik/kraft, physik/masse]",
    ],
    [
      "a list that names a competency twice",
      (root) =>
        edit(root, "kapitel/wdh.yaml", "recap: physik/gewichtskraft-berechnen", "recap: [physik/masse, physik/masse]"),
      "src/kapitel/wdh.yaml:2: recap: names a competency twice; name each competency once",
    ],
    [
      "an empty list",
      (root) => edit(root, "kapitel/wdh.yaml", "recap: physik/gewichtskraft-berechnen", "recap: []"),
      "src/kapitel/wdh.yaml:2: recap: is an empty list; name at least one competency: write <subject>/<competency> with the ids of the learning map, e.g. physik/gewichtskraft-berechnen, or a list of several, e.g. [physik/kraft, physik/masse]",
    ],
    [
      "a recap that is neither a competency nor a list",
      (root) => edit(root, "kapitel/wdh.yaml", "recap: physik/gewichtskraft-berechnen", "recap: { physik: masse }"),
      'src/kapitel/wdh.yaml:2: recap: {"physik":"masse"} is no competency; write <subject>/<competency> with the ids of the learning map, e.g. physik/gewichtskraft-berechnen, or a list of several, e.g. [physik/kraft, physik/masse]',
    ],
    [
      "a third exercise",
      (root) =>
        writeFileSync(
          join(root, "src/kapitel/wdh.yaml"),
          `${RECAP}${EXERCISE}${exercise("summe-zwei")}${exercise("summe-drei")}`,
        ),
      "src/kapitel/wdh.yaml:28: blocks[0].blocks[3]: the exercise generated is one too many on a recap page: it repeats physik/gewichtskraft-berechnen and has at most 2 exercises, to check what it repeats, and the apps of that competency's strand practise it; remove the exercise, or make it a page of the app's own competencies",
    ],
    [
      "a title for a competency the page does not repeat",
      (root) =>
        edit(
          root,
          "kapitel/wdh.yaml",
          "recap: physik/gewichtskraft-berechnen",
          "recap: physik/gewichtskraft-berechnen\nrecapTitles:\n  physik/masse: { de: Masse, en: Mass }",
        ),
      "src/kapitel/wdh.yaml:4: recapTitles.physik/masse: physik/masse is not in recap (physik/gewichtskraft-berechnen); give a title only to a competency the page repeats",
    ],
    [
      "a third exercise on a page that repeats several",
      (root) =>
        writeFileSync(
          join(root, "src/kapitel/wdh.yaml"),
          `${RECAP_SEVERAL}${EXERCISE}${exercise("summe-zwei")}${exercise("summe-drei")}`,
        ),
      "src/kapitel/wdh.yaml:28: blocks[0].blocks[3]: the exercise generated is one too many on a recap page: it repeats physik/gewichtskraft-berechnen, physik/masse and has at most 2 exercises, to check what it repeats, and the apps of those competencies' strands practise them; remove the exercise, or make it a page of the app's own competencies",
    ],
  ];

  test("may have one or two exercises", () => {
    for (const exercises of [EXERCISE, `${EXERCISE}${exercise("summe-zwei")}`]) {
      const root = withRecap(v2());
      writeFileSync(join(root, "src/kapitel/wdh.yaml"), `${RECAP}${exercises}`);
      expect(problemsOf(root)).toEqual([]);
    }
  });

  test.each(cases)("fails with %s", (_name, breakIt, line) => {
    const root = withRecap(v2());
    breakIt(root);
    expect(problemsOf(root)).toEqual([line]);
  });

  test("counts an exercise component as an exercise", () => {
    // the template: format 2, with the exercise component ProzentFeld
    const root = mkdtempSync(join(tmpdir(), "explainer-format-recap-"));
    cpSync(join(import.meta.dirname, "../explainer/src"), join(root, "src"), { recursive: true });
    const block = /      - type: vue-component\n[\s\S]*?(?=      - type: open-task)/.exec(
      readFileSync(join(root, "src/prozent/prozentwert.yaml"), "utf8"),
    )?.[0];
    expect(block).toBeDefined();
    writeFileSync(
      join(root, "src/prozent/wdh.yaml"),
      [
        "title: Brüche – kurz wiederholt",
        "recap: mathematik/brueche-erweitern",
        "scope: Wiederholt, wie man einen Bruch erweitert.",
        "blocks:",
        "  - type: section",
        "    id: brueche",
        "    title: Brüche",
        "    blocks:",
        "      - type: text",
        "        text: Ein Bruch bleibt gleich, wenn du Zähler und Nenner mit derselben Zahl malnimmst.",
        `${block ?? ""}`,
      ].join("\n"),
    );
    edit(
      root,
      "prozent/chapter.yaml",
      "pages: [das-brauchst-du, prozentwert, prozentsatz, grundwert]",
      "pages: [das-brauchst-du, prozentwert, prozentsatz, grundwert, wdh]",
    );
    // one component is within the limit of two exercises
    expect(problemsOf(root)).toEqual([]);
    // a second and a third make three: the third is one too many, and it is the exercise component's turn
    const page = readFileSync(join(root, "src/prozent/wdh.yaml"), "utf8");
    writeFileSync(
      join(root, "src/prozent/wdh.yaml"),
      page.replace(`${block ?? ""}`, `${block ?? ""}${block ?? ""}${block ?? ""}`),
    );
    expect(problemsOf(root).some((line) => line.includes("one too many on a recap page"))).toBe(true);
  }, 30_000);

  test("is a field of format 2", () => {
    const root = withRecap(app());
    expect(problemsOf(root)).toEqual([
      "src/kapitel/wdh.yaml:2: recap: recap is a field of format 2; add format: 2 and the app's strand or subject to src/app.yaml, or remove it",
    ]);
  });

  test("is not in a self-assessment", () => {
    const root = withRecap(v2());
    writeFileSync(join(root, "src/kapitel/wdh.yaml"), RECAP);
    edit(
      root,
      "kapitel/chapter.yaml",
      "pages: [eins, zwei, wdh]",
      "pages: [eins, zwei, wdh]\nselfAssessment:\n  pages:\n    - exercises: [/kapitel/eins/#summe, /kapitel/zwei/#punkt, /kapitel/wdh/#gewichtskraft]",
    );
    expect(problemsOf(root)).toEqual([
      "src/kapitel/chapter.yaml:5: selfAssessment.pages[0].exercises[2]: /kapitel/wdh/#gewichtskraft is on a recap page, whose exercises are left out of the self-assessment; choose an exercise of a page of the app's own competencies",
    ]);
  });

  describe("the banner at the top of a recap page", () => {
    /** `root` with the recap page RECAP as the first page of the chapter, before the lesson pages eins and zwei. */
    const recapFirst = (root: string): string => {
      writeFileSync(join(root, "src/kapitel/wdh.yaml"), RECAP);
      edit(root, "kapitel/chapter.yaml", "pages: [eins, zwei]", "pages: [wdh, eins, zwei]");
      return root;
    };
    const bodyOf = (root: string, lang: string, path: string): string => {
      const site = loadSite(root, 0);
      return renderPage(
        site,
        routes(site).find((route) => route.lang === lang && route.path === path) ?? routes(site)[0]!,
      ).body;
    };
    const banner = (body: string): string =>
      /<aside class="explainer-recap-skip"[\s\S]*?<\/aside>/.exec(body)?.[0] ?? "";

    test("leads from a recap page at the start to the first lesson page, above the title", () => {
      const root = recapFirst(v2());
      const page = bodyOf(root, "de", "kapitel/wdh/");
      expect(banner(page)).toBe(
        '<aside class="explainer-recap-skip" aria-label="Wiederholung"><div><span class="explainer-recap-chip">Wiederholung</span><p>Das kennst du schon? Dann spring direkt zur ersten Lernseite.</p></div><a class="explainer-recap-skip-button" href="../../kapitel/eins/" aria-label="Direkt loslegen: Eins">Direkt loslegen →</a></aside>',
      );
      expect(page.indexOf("explainer-recap-skip")).toBeLessThan(page.indexOf("<h1"));
      expect(banner(bodyOf(root, "en", "en/kapitel/wdh/"))).toContain(
        "Know this already? Skip straight to the first lesson page.",
      );
      expect(banner(bodyOf(root, "en", "en/kapitel/wdh/"))).toContain('aria-label="Start right away: One"');
      // a lesson page has none
      expect(bodyOf(root, "de", "kapitel/eins/")).not.toContain("explainer-recap-skip");
    });

    test("several recap pages in a row all lead to the first page that is none", () => {
      const root = recapFirst(v2());
      writeFileSync(join(root, "src/kapitel/wdh-zwei.yaml"), RECAP_SEVERAL);
      edit(root, "kapitel/chapter.yaml", "pages: [wdh, eins, zwei]", "pages: [wdh, wdh-zwei, eins, zwei]");
      for (const path of ["kapitel/wdh/", "kapitel/wdh-zwei/"]) {
        expect(banner(bodyOf(root, "de", path))).toContain('href="../../kapitel/eins/"');
      }
    });

    test("a recap page after lesson pages leads to the next lesson page, called next", () => {
      const root = v2();
      writeFileSync(join(root, "src/kapitel/wdh.yaml"), RECAP);
      edit(root, "kapitel/chapter.yaml", "pages: [eins, zwei]", "pages: [eins, wdh, zwei]");
      const text = banner(bodyOf(root, "de", "kapitel/wdh/"));
      expect(text).toContain('href="../../kapitel/zwei/"');
      expect(text).toContain("Dann spring direkt zur nächsten Lernseite.");
    });

    test("a recap page with no lesson page after it has no banner", () => {
      expect(bodyOf(withRecap(v2()), "de", "kapitel/wdh/")).not.toContain("explainer-recap-skip");
    });
  });

  test("shows that it is a recap and links the competency on the learning map; the contents mark it", () => {
    const root = withRecap(v2());
    const site = loadSite(root, 0);
    const body = (lang: string, path: string) =>
      renderPage(site, routes(site).find((route) => route.lang === lang && route.path === path) ?? routes(site)[0]!)
        .body;
    const page = body("de", "kapitel/wdh/");
    const notice = /<aside class="explainer-recap"[\s\S]*?<\/aside>/.exec(page)?.[0] ?? "";
    expect(notice).toContain("Wiederholung");
    expect(notice).toContain(
      'Das brauchst du für dieses Kapitel: <a href="https://lernapps.net/apps/map/physik/c/gewichtskraft-berechnen/" rel="noopener">physik/gewichtskraft-berechnen</a> <span class="explainer-recap-hint">(externe Seite, die Lernlandkarte auf lernapps.net)</span>.',
    );
    expect(notice).not.toContain("<ul>");
    // at the top: before the first section
    expect(page.indexOf("explainer-recap")).toBeLessThan(page.indexOf('id="gewichtskraft"'));
    expect(body("en", "en/kapitel/wdh/")).toContain(">Recap<");
    // a page of the app's own competencies has no notice
    expect(body("de", "kapitel/eins/")).not.toContain('class="explainer-recap"');
    // the contents of the start page mark the recap page, and no other
    const start = body("de", "");
    expect(start.match(/explainer-recap-note/g)?.length).toBe(1);
    expect(start).toMatch(
      /Gewichtskraft – kurz wiederholt<\/a> <span class="explainer-recap-note">\(Wiederholung\)<\/span>/,
    );
  });

  test("names a competency by its title when the page gives one, else by its id; the notice comes before the tutor", () => {
    const titled = RECAP_SEVERAL.replace(
      "recap: [physik/gewichtskraft-berechnen, physik/masse]",
      "recap: [physik/gewichtskraft-berechnen, physik/masse]\nrecapTitles:\n  physik/masse: { de: Masse messen, en: Measuring mass }",
    );
    const site = loadSite(withRecap(v2(), titled), 0);
    const route = routes(site).find((candidate) => candidate.lang === "de" && candidate.path === "kapitel/wdh/");
    const body = renderPage(site, route ?? routes(site)[0]!).body;
    const notice = /<aside class="explainer-recap"[\s\S]*?<\/aside>/.exec(body)?.[0] ?? "";
    expect(notice).toContain('rel="noopener">Masse messen</a>');
    expect(notice).toContain('rel="noopener">physik/gewichtskraft-berechnen</a>');
    // what a recap page says first is what it is for: the tutor and the first section follow the notice
    expect(body.indexOf("explainer-recap")).toBeLessThan(body.indexOf("explainer-tutor-page"));
    expect(body).not.toContain("explainer-toc");
  });

  test("repeating several, links each competency on the learning map, in a list", () => {
    const site = loadSite(withRecap(v2(), RECAP_SEVERAL), 0);
    const body = (lang: string, path: string) =>
      renderPage(site, routes(site).find((route) => route.lang === lang && route.path === path) ?? routes(site)[0]!)
        .body;
    const notice = (lang: string, path: string) =>
      /<aside class="explainer-recap"[\s\S]*?<\/aside>/.exec(body(lang, path))?.[0] ?? "";
    expect(notice("de", "kapitel/wdh/")).toContain(
      [
        "<p>Das brauchst du für dieses Kapitel:</p>",
        '<ul><li><a href="https://lernapps.net/apps/map/physik/c/gewichtskraft-berechnen/" rel="noopener">physik/gewichtskraft-berechnen</a> <span class="explainer-recap-hint">(externe Seite, die Lernlandkarte auf lernapps.net)</span></li>' +
          '<li><a href="https://lernapps.net/apps/map/physik/c/masse/" rel="noopener">physik/masse</a> <span class="explainer-recap-hint">(externe Seite, die Lernlandkarte auf lernapps.net)</span></li></ul>',
      ].join("\n"),
    );
    expect(notice("en", "en/kapitel/wdh/")).toContain("You need these for this chapter:");
  });

  test("tells the tutor that it is a recap, with the link to the learning map", () => {
    const site = loadSite(withRecap(v2()), 0);
    const page = site.chapters[0]?.pages[2];
    if (page === undefined) throw new Error("no recap page");
    const { markdown } = tutorPage(site, page, "de", new Map());
    expect(markdown).toContain(
      "Diese Seite ist eine Wiederholung: Sie wiederholt etwas, das das Kind schon können sollte, und hat höchstens zwei Aufgaben zur Kontrolle.",
    );
    expect(markdown).toContain("https://lernapps.net/apps/map/physik/c/gewichtskraft-berechnen/");
    const several = loadSite(withRecap(v2(), RECAP_SEVERAL), 0);
    const recapPage = several.chapters[0]?.pages[2];
    if (recapPage === undefined) throw new Error("no recap page");
    expect(tutorPage(several, recapPage, "de", new Map()).markdown).toContain(
      "https://lernapps.net/apps/map/physik/c/gewichtskraft-berechnen/, https://lernapps.net/apps/map/physik/c/masse/",
    );
  });

  test("is left out of the self-assessment", () => {
    const root = withRecap(v2());
    edit(
      root,
      "kapitel/chapter.yaml",
      "pages: [eins, zwei, wdh]",
      "pages: [eins, zwei, wdh]\nselfAssessment:\n  pages:\n    - exercises: [/kapitel/eins/#summe, /kapitel/zwei/#punkt]",
    );
    const site = loadSite(root, 0);
    const [assessment] = assessments(site);
    expect(assessment?.pages.map((page) => page.id)).toEqual(["eins", "zwei"]);
  });
});

describe("the page list for the catalog", () => {
  const built = async (root: string) => {
    await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [explainer()] });
    return join(root, "dist");
  };

  test("format 2 writes lernapps-pages.json beside index.html: strand, and each page in order with its address, title and competencies", async () => {
    const dist = await built(v2());
    expect(existsSync(join(dist, "index.html"))).toBe(true);
    expect(JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8"))).toEqual({
      format: 1,
      strand: "mathematik/stochastik",
      recapSkip: true,
      pages: [
        { path: "kapitel/eins/", title: { de: "Eins", en: "One" }, competencies: ["laplace"] },
        { path: "kapitel/zwei/", title: { de: "Zwei", en: "Two" }, competencies: ["laplace", "baumdiagramm"] },
      ],
    });
    // once, at the root: not in a language tree
    expect(existsSync(join(dist, "en", PAGE_LIST))).toBe(false);
  }, 30_000);

  test("a page ahead of a prerequisite on purpose carries ahead in the list", async () => {
    const root = v2();
    edit(root, "kapitel/eins.yaml", "competencies: [laplace]", "competencies: [laplace]\nahead: [baumdiagramm]");
    expect(problemsOf(root)).toEqual([]);
    const dist = await built(root);
    expect(JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8")).pages[0]).toEqual({
      path: "kapitel/eins/",
      title: { de: "Eins", en: "One" },
      competencies: ["laplace"],
      ahead: ["baumdiagramm"],
    });
  }, 30_000);

  test("format 2 with a subject writes subject instead of strand", async () => {
    const dist = await built(unit());
    expect(JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8"))).toEqual({
      format: 1,
      subject: "franzoesisch",
      recapSkip: true,
      pages: [
        { path: "kapitel/eins/", title: { de: "Eins", en: "One" }, competencies: ["laplace"] },
        { path: "kapitel/zwei/", title: { de: "Zwei", en: "Two" }, competencies: ["laplace", "baumdiagramm"] },
      ],
    });
  }, 30_000);

  test("format 2 with strand none writes the list without competencies", async () => {
    const dist = await built(v2("none"));
    expect(JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8"))).toEqual({
      format: 1,
      strand: "none",
      recapSkip: true,
      pages: [
        { path: "kapitel/eins/", title: { de: "Eins", en: "One" } },
        { path: "kapitel/zwei/", title: { de: "Zwei", en: "Two" } },
      ],
    });
  }, 30_000);

  test("names a recap page with recap instead of competencies, with a strand and with strand none", async () => {
    for (const strand of ["mathematik/stochastik", "none"]) {
      const dist = await built(withRecap(v2(strand)));
      const list = JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8")) as { pages: unknown[] };
      expect(list.pages.at(-1)).toEqual({
        path: "kapitel/wdh/",
        title: { de: "Gewichtskraft – kurz wiederholt", en: "Weight – a short recap" },
        recap: "physik/gewichtskraft-berechnen",
      });
    }
  }, 60_000);

  test("names the competencies of a recap page that repeats several as a list", async () => {
    const dist = await built(withRecap(v2(), RECAP_SEVERAL));
    const list = JSON.parse(readFileSync(join(dist, PAGE_LIST), "utf8")) as { pages: unknown[] };
    expect(list.pages.at(-1)).toEqual({
      path: "kapitel/wdh/",
      title: { de: "Gewichtskraft – kurz wiederholt", en: "Weight – a short recap" },
      recap: ["physik/gewichtskraft-berechnen", "physik/masse"],
    });
  }, 30_000);

  test("format 1 writes no list", async () => {
    const dist = await built(app());
    expect(existsSync(join(dist, "index.html"))).toBe(true);
    expect(existsSync(join(dist, PAGE_LIST))).toBe(false);
  }, 30_000);

  test("the template is format 2: its strand, a recap page, and the competencies of its three lesson pages", async () => {
    const root = mkdtempSync(join(tmpdir(), "explainer-format-template-"));
    cpSync(join(import.meta.dirname, "../explainer/src"), join(root, "src"), { recursive: true });
    const site = check(root, 5).site;
    expect(site?.app.format).toBe(2);
    expect(site?.app.strand).toBe("mathematik/arithmetik");
    expect(site?.chapters.flatMap((chapter) => chapter.pages.map((page) => page.competencies))).toEqual([
      undefined,
      ["prozent-prozentwert"],
      ["prozent-prozentsatz"],
      ["prozent-grundwert"],
    ]);
  }, 30_000);
});

describe("actionable block schema errors", () => {
  test("BLOCK_DEFINITIONS covers every non-question block type in explainer.v1.schema.json", () => {
    const allTypes = explainerSchemaV1.$defs.block.properties.type.enum;
    const missing = allTypes.filter((type) => !(type in QUESTION_BRANCH) && !(type in BLOCK_DEFINITIONS));
    expect(missing).toEqual([]);
  });

  test("unknown field on a vocabulary block lists its allowed fields", () => {
    const root = app();
    edit(
      root,
      "kapitel/zwei.yaml",
      "blocks:\n",
      `blocks:\n  - type: vocabulary\n    caption: { de: Wörter, en: Words }\n    languages: { source: de, target: fr }\n    entries: [{ target: bonjour, source: hallo }]\n    bogus: 1\n`,
    );
    const lines = problemsOf(root);
    expect(lines).toEqual([
      expect.stringContaining("bogus is not a field of a vocabulary block (allowed: caption, entries, languages)"),
    ]);
  });

  test("unknown field on a self-test block lists its allowed fields", () => {
    const root = app();
    edit(
      root,
      "kapitel/zwei.yaml",
      "blocks:\n",
      `blocks:\n  - type: self-test\n    question: { de: Frage?, en: Question? }\n    options:\n      - { text: { de: A, en: A }, correct: true, info: { de: Richtig, en: Right } }\n      - { text: { de: B, en: B }, correct: false, info: { de: Falsch, en: Wrong } }\n    bogus: 1\n`,
    );
    const lines = problemsOf(root);
    expect(lines).toEqual([
      expect.stringContaining("bogus is not a field of a self-test block (allowed: options, question, right, wrong)"),
    ]);
  });

  test("unknown field on a single-choice exercise lists its allowed fields", () => {
    const root = app();
    edit(
      root,
      "kapitel/zwei.yaml",
      "blocks:\n",
      `blocks:\n  - type: single-choice\n    id: sc-test\n    text: { de: Frage?, en: Question? }\n    options:\n      - { text: { de: A, en: A }, correct: true, info: { de: Richtig, en: Right } }\n      - { text: { de: B, en: B }, correct: false, info: { de: Falsch, en: Wrong } }\n    explanation: { de: Darum., en: Because. }\n    bogus: 1\n`,
    );
    const lines = problemsOf(root);
    expect(lines).toEqual([expect.stringContaining("bogus is not a field of a single-choice exercise (allowed:")]);
    expect(lines[0]).toContain("options");
    expect(lines[0]).toContain("explanation");
  });
});
