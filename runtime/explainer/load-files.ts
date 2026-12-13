// Browser-safe core of explainer content loading and validation (used by both Node builds in load.ts and the browser
// runtime in browser.ts). Reads files exclusively through FileSource without node:fs or node:path.
import { checkBlocks } from "./check-page.ts";
import type { readComponents } from "./components/read.ts";
import { kurztestAsSelfTest } from "./selftest.ts";
import {
  isExercise,
  recaps,
  type App,
  type AudioFile,
  type Block,
  type BlockOf,
  type Chapter,
  type ComponentUse,
  type DataRecord,
  type Page,
  type SelfAssessment,
  type Site,
} from "./content.ts";
import { allBlocks } from "./routes.ts";
import { ASSESSMENT, drawsTasks, exerciseOf, parseRef } from "./assessment.ts";
import { formatOf, validate, type Format } from "./schema.ts";
import { modelNames, readModels } from "./model/files.ts";
import { readAudio } from "../shared/audio.ts";
import { isObject, Problems, readYamlFrom, Texts, type Path, type YamlFile } from "../shared/content-core.ts";
import { readTextFile, type TextFile } from "./text-file.ts";
import type { FileSource } from "../shared/files.ts";
import { isLanguage, LANGUAGES, languageListProblems } from "../shared/languages.ts";

export { SCHEMA_ID, SCHEMA_ID_V2, type Format } from "./schema.ts";
export const RULE_URL = "https://lernapps.net/tooling/rules/#explainer-content-valid";

/** What src/ may hold besides the chapter folders. */
const SRC =
  "src/ holds only app.yaml, the chapter folders, data/, texts/, images/, models/, audio/, components/, datasets/ and main.ts";
/** Chapter ids that would collide with other addresses: data files, images, the glossary, the scope, language trees. */
const RESERVED = new Set([
  "data",
  "texts",
  "images",
  "models",
  "audio",
  "glossar",
  "medien",
  "components",
  "datasets",
  "assets",
  "scope",
  ASSESSMENT,
]);
/** The exercises a recap page may have, components included: enough to check what it repeats, not to practise it. */
export const MAX_RECAP_EXERCISES = 2;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const IMAGE = /^[a-z0-9]+(-[a-z0-9]+)*\.(svg|png|jpg|webp)$/;
const AUDIO = /^[a-z0-9]+(-[a-z0-9]+)*\.mp3$/;

/** The content could not be read: one problem per line in `problems`. */
export class ContentError extends Error {
  readonly problems: readonly string[];
  constructor(problems: readonly string[], format: Format = 1) {
    super(
      [
        `the explainer's content in src/ is not valid (${RULE_URL}):`,
        ...problems.map((problem) => `  - ${problem}`),
        `Fix the problems above (format ${format}; see the lernapps-explainer skill references).`,
      ].join("\n"),
    );
    this.problems = problems;
  }
}

/** Optional host hooks passed by Node builds (filesystem paths, Vue component reader, git metadata). */
export interface CheckOptions {
  seeds?: number;
  storage?: string;
  repository?: string | undefined;
  revision?: string | undefined;
  readComponents?: () => ReturnType<typeof readComponents>;
  /** Maps a src/-relative asset path (e.g. "images/a.svg" or "audio/a.mp3") to the path stored on Site. */
  assetPath?: (srcRelative: string) => string;
}

/** Checks the order list `list` (at `key` of `yaml`) against the ids that exist; true when they agree. */
function checkOrder(
  yaml: YamlFile,
  key: string,
  list: readonly string[],
  existing: readonly string[],
  what: { one: string; folder: string; file: (id: string) => string },
  problems: Problems,
): boolean {
  let ok = true;
  list.forEach((id, index) => {
    if (list.indexOf(id) !== index) {
      problems.at(yaml, [key, index], `${id} is listed twice; list each ${what.one} exactly once`);
      ok = false;
    } else if (!existing.includes(id)) {
      problems.at(yaml, [key, index], `${id} is listed, but ${what.file(id)} does not exist`);
      ok = false;
    }
  });
  for (const id of existing.filter((candidate) => !list.includes(candidate))) {
    problems.at(yaml, [key], `${id} is not listed; list each ${what.one} of ${what.folder} exactly once`);
    ok = false;
  }
  return ok;
}

/**
 * The problems of the self-assessment `assessment` of `yaml`: of the app (no `chapter`), or of the chapter `chapter`,
 * whose exercises are all its own. Each reference names a page and an exercise of it of a question type or generated;
 * a question is listed once, a generated exercise may be listed again (each listing draws a task of its own).
 */
function checkAssessment(
  yaml: YamlFile,
  assessment: SelfAssessment,
  chapters: readonly Chapter[],
  chapter: string | undefined,
  components: Site["components"],
  problems: Problems,
): void {
  const seen = new Set<string>();
  assessment.pages.forEach((step, index) => {
    step.exercises.forEach((ref, at) => {
      const path = ["selfAssessment", "pages", index, "exercises", at];
      const parts = parseRef(ref);
      if (parts === undefined) return;
      const twice = seen.has(ref);
      seen.add(ref);
      if (chapter !== undefined && parts.chapter !== chapter) {
        problems.at(
          yaml,
          path,
          `${ref} is not an exercise of the chapter ${chapter}; a chapter's self-assessment asks only its own pages; the app's is every chapter's together`,
        );
        return;
      }
      const page = chapters
        .find((candidate) => candidate.id === parts.chapter)
        ?.pages.find((candidate) => candidate.id === parts.page);
      if (page === undefined) {
        problems.at(yaml, path, `${ref} names no page of the app; write /<chapter>/<page>/#<exercise>`);
        return;
      }
      if (page.recap !== undefined) {
        problems.at(
          yaml,
          path,
          `${ref} is on a recap page, whose exercises are left out of the self-assessment; choose an exercise of a page of the app's own competencies`,
        );
        return;
      }
      const exercise = exerciseOf(components, page, parts.exercise);
      // a generated exercise or an exercise component may be listed again: each listing draws a task of its own
      if (twice && exercise !== undefined && !drawsTasks(exercise)) {
        problems.at(
          yaml,
          path,
          `${ref} is listed twice, and a question shows the same task each time; list it once (a generated exercise or an exercise component may be listed again: each listing draws a task of its own)`,
        );
        return;
      }
      if (exercise?.type === "speaking-task") {
        problems.at(
          yaml,
          path,
          `${ref} is a speaking task, which the learner rates themself: a self-assessment would be a rating of a rating; choose another exercise of the page`,
        );
        return;
      }
      if (exercise !== undefined) return;
      const component = components.some(
        (use) => use.id === parts.exercise && [...allBlocks(page.blocks)].some((block) => block === use.block),
      );
      problems.at(
        yaml,
        path,
        component
          ? `${ref} is a component that checks no answer; choose an exercise: generated, a question type, or an exercise component`
          : `${ref} names no exercise of ${page.file}; use the id of one of its exercises: generated, a question type, a language task, or an exercise component`,
      );
    });
  });
}

/** Each block of `blocks` and the blocks inside them, with its path in the page's file. */
function* blockPaths(blocks: readonly Block[], path: Path): Generator<[Block, Path]> {
  for (const [index, block] of blocks.entries()) {
    yield [block, [...path, index]];
    if (block.type === "section" || block.type === "example" || block.type === "note") {
      yield* blockPaths(block.blocks, [...path, index, "blocks"]);
    }
  }
}

/** How many seeds the property test of each generated exercise draws at build time. */
export const SEEDS = 200;

/** `{ [key]: value }`, or nothing when the build did not find the value. */
const found = <K extends string>(key: K, value: string | undefined): Partial<Record<K, string>> =>
  value === undefined ? {} : ({ [key]: value } as Record<K, string>);

/** The problems of the content in `files` under `src/`, and the Site when there are none. */
export function checkFiles(
  files: FileSource,
  options: CheckOptions = {},
): { site?: Site; problems: string[]; format: Format } {
  const seeds = options.seeds ?? SEEDS;
  const assetPath = options.assetPath ?? ((srcRelative: string) => `src/${srcRelative}`);
  const problems = new Problems();
  if (!files.exists("src/app.yaml") || files.isDirectory("src/app.yaml")) {
    problems.file(
      "src/app.yaml",
      "is missing: the app's title, intro, languages and the order of its chapters belong there",
    );
    return { problems: problems.lines, format: 1 };
  }

  // what src/ holds
  const chapterIds: string[] = [];
  const dataFiles = new Map<string, YamlFile>();
  const textFiles = new Map<string, TextFile>();
  const audio = new Map<string, AudioFile>();
  let modelList: string[] = [];
  for (const name of files.entries("src")) {
    const path = `src/${name}`;
    if (name === "app.yaml" || name === "main.ts") continue;
    // the databases of the SQL engine, which its plugin reads (engines/sql-build.ts)
    if ((name === "components" || name === "datasets") && files.isDirectory(path)) continue;
    if (!files.isDirectory(path)) {
      problems.file(path, `not part of an explainer; ${SRC}`);
    } else if (name === "images") {
      for (const image of files.entries(path)) {
        if (files.isDirectory(`${path}/${image}`) || !IMAGE.test(image)) {
          problems.file(
            `src/images/${image}`,
            "not an image of an explainer; src/images/ holds image files <name>.svg, .png, .jpg or .webp, with a lower-case name",
          );
        }
      }
    } else if (name === "models") {
      modelList = modelNames(files, problems);
    } else if (name === "audio") {
      for (const sound of files.entries(path)) {
        const file = `src/audio/${sound}`;
        if (files.isDirectory(file) || !AUDIO.test(sound)) {
          problems.file(
            file,
            "not an audio file of an explainer; src/audio/ holds MP3 files <name>.mp3, with a lower-case name",
          );
          continue;
        }
        const read = readAudio(files.readBytes(file));
        if (read.meta === undefined) for (const problem of read.problems) problems.file(file, problem);
        else audio.set(`audio/${sound}`, { file: assetPath(`audio/${sound}`), meta: read.meta });
      }
    } else if (name === "texts") {
      for (const file of files.entries(path)) {
        const id = file.replace(/\.md$/, "");
        if (files.isDirectory(`${path}/${file}`) || !file.endsWith(".md") || !ID.test(id)) {
          problems.file(
            `src/texts/${file}`,
            "not a text file; src/texts/ holds text files <name>.md, with a lower-case name",
          );
          continue;
        }
        const text = readTextFile(files.readText(`${path}/${file}`), `src/texts/${file}`, problems);
        // a file with problems stands in with no text, so that the blocks that name it add no problem of their own
        textFiles.set(id, text ?? { source: "", licence: "", body: "" });
      }
    } else if (name === "data") {
      for (const file of files.entries(path)) {
        const id = file.replace(/\.yaml$/, "");
        if (files.isDirectory(`${path}/${file}`) || !file.endsWith(".yaml") || !ID.test(id)) {
          problems.file(
            `src/data/${file}`,
            "not a data file; src/data/ holds data files <name>.yaml, with a lower-case name",
          );
          continue;
        }
        const yaml = readYamlFrom(files, `src/data/${file}`, problems);
        if (yaml !== undefined && validate(yaml, "data", problems)) dataFiles.set(id, yaml);
      }
    } else if (!ID.test(name)) {
      problems.file(
        `src/${name}/`,
        `the folder's name is the chapter's id: use lower-case letters, digits and hyphens`,
      );
    } else if (RESERVED.has(name) || /^[a-z]{2}$/.test(name)) {
      problems.file(
        `src/${name}/`,
        `${name} is reserved for the app's addresses (data, texts, images, models, glossar, components, datasets, assets, ${ASSESSMENT} and two-letter language codes); rename the chapter`,
      );
    } else chapterIds.push(name);
  }

  // the components, read with Vue's SFC compiler only when a reader is provided (Node build)
  let components: ReturnType<typeof readComponents> | undefined;
  if (files.exists("src/components") && files.isDirectory("src/components")) {
    if (options.readComponents !== undefined) {
      components = options.readComponents();
      for (const problem of components.problems) problems.add(problem);
    } else if (files.entries("src/components").length > 0) {
      problems.file(
        "src/components/",
        "custom Vue components are not supported in the browser player yet; use built-in blocks and SVG figures, or submit through GitHub",
      );
    }
  }

  // the app
  const appYaml = readYamlFrom(files, "src/app.yaml", problems);
  const format = formatOf(appYaml?.value);
  if (appYaml === undefined || !validate(appYaml, "app", problems, format)) return { problems: problems.lines, format };
  const app = appYaml.value as App;
  const languageList = languageListProblems(app.languages, LANGUAGES);
  for (const problem of languageList) {
    problems.at(appYaml, ["languages", Math.max(app.languages.lastIndexOf(problem.lang), 0)], problem.message);
  }
  if (languageList.length > 0) return { problems: problems.lines, format };
  const texts = new Texts(app.languages, problems);
  texts.check(appYaml, ["title"], "plain");
  texts.check(appYaml, ["intro"], "markdown");
  texts.check(appYaml, ["tutor", "rules"], "markdown");
  app.sources?.forEach((_source, index) => texts.check(appYaml, ["sources", index, "title"], "plain"));
  // the 3D models with their credits (dec-labelled-figure-3d)
  const models = readModels(files, modelList, texts, problems, assetPath);
  const modelsUsed = new Set<string>();
  const brokenModels = new Set(modelList.map((name) => `models/${name}.glb`).filter((model) => !models.has(model)));
  // a text by language anywhere in a record, also in the lists and records of a record: a map of strings with a
  // language among its keys; a record whose fields are all texts ({ name: Geige, familie: Streicher }) is no text
  const checkDataTexts = (yaml: YamlFile, path: (string | number)[], value: unknown): void => {
    if (Array.isArray(value)) value.forEach((item, index) => checkDataTexts(yaml, [...path, index], item));
    else if (isObject(value)) {
      const fields = Object.entries(value);
      if (fields.every(([, field]) => typeof field === "string") && fields.some(([key]) => isLanguage(key))) {
        texts.check(yaml, path, "plain");
      } else for (const [field, item] of fields) checkDataTexts(yaml, [...path, field], item);
    }
  };
  for (const yaml of dataFiles.values()) {
    (yaml.value as DataRecord[]).forEach((record, index) => checkDataTexts(yaml, [index], record));
  }
  const chaptersOk = checkOrder(
    appYaml,
    "chapters",
    app.chapters,
    chapterIds,
    { one: "chapter", folder: "src/", file: (id) => `src/${id}/` },
    problems,
  );

  // the chapters and their pages
  const terms = new Map<string, string>();
  const images = new Map<string, string>();
  const anchors = new Map<string, Set<string>>();
  const uses: ComponentUse[] = [];
  const dataUsed = new Set<string>();
  const textsUsed = new Set<string>();
  const resolveImage = (image: string): string | undefined => {
    const file = `src/${image}`;
    return files.exists(file) && !files.isDirectory(file) ? assetPath(image) : undefined;
  };
  // false once a chapter or page could not be read: what it names is unknown, so no data file counts as unused
  let complete = true;
  const chapters: Chapter[] = [];
  const chapterFiles = new Map<string, YamlFile>();
  for (const chapterId of chaptersOk ? app.chapters : chapterIds) {
    const folder = `src/${chapterId}`;
    const pageIds: string[] = [];
    for (const name of files.entries(folder)) {
      const file = `${folder}/${name}`;
      if (name === "chapter.yaml") continue;
      if (files.isDirectory(file)) {
        problems.file(
          `${file}/`,
          "a folder inside a chapter; an explainer goes app, chapter, page, and two section levels inside a page: split the app",
        );
      } else if (!name.endsWith(".yaml")) {
        problems.file(
          file,
          `not part of an explainer; a chapter folder holds only chapter.yaml and its pages <page>.yaml`,
        );
      } else if (!ID.test(name.slice(0, -".yaml".length))) {
        problems.file(file, `the file's name is the page's id: use lower-case letters, digits and hyphens`);
      } else if (name === `${ASSESSMENT}.yaml`) {
        problems.file(file, `${ASSESSMENT} is reserved for the chapter's self-assessment; rename the page`);
      } else {
        const pageId = name.slice(0, -".yaml".length);
        pageIds.push(pageId);
      }
    }
    if (!files.exists(`${folder}/chapter.yaml`) || files.isDirectory(`${folder}/chapter.yaml`)) {
      problems.file(
        `${folder}/chapter.yaml`,
        "is missing: a chapter folder needs its chapter.yaml with its title and the order of its pages",
      );
      complete = false;
      continue;
    }
    const chapterYaml = readYamlFrom(files, `${folder}/chapter.yaml`, problems);
    if (chapterYaml === undefined || !validate(chapterYaml, "chapter", problems)) {
      complete = false;
      continue;
    }
    const chapter = chapterYaml.value as Omit<Chapter, "id" | "pages"> & { pages: string[] };
    chapterFiles.set(chapterId, chapterYaml);
    texts.check(chapterYaml, ["title"], "plain");
    texts.check(chapterYaml, ["summary"], "markdown");
    const pagesOk = checkOrder(
      chapterYaml,
      "pages",
      chapter.pages,
      pageIds,
      { one: "page", folder: `${folder}/`, file: (id) => `${folder}/${id}.yaml` },
      problems,
    );
    const pages: Page[] = [];
    for (const pageId of pagesOk ? chapter.pages : pageIds) {
      const file = `${folder}/${pageId}.yaml`;
      const yaml = readYamlFrom(files, file, problems);
      if (yaml === undefined || !validate(yaml, "page", problems, format)) {
        complete = false;
        continue;
      }
      // recap as written: one competency or a list of them; the page keeps the list
      const written = yaml.value as Omit<Page, "id" | "chapter" | "file" | "recap"> & {
        recap?: string | readonly string[];
      };
      const { recap: _written, ...rest } = written;
      const recap = recaps(written.recap);
      const page: Omit<Page, "id" | "chapter" | "file"> = { ...rest, ...(recap === undefined ? {} : { recap }) };
      // format 2: the competencies a page practises, by the app's strand or subject
      if (app.strand === "none" && page.competencies !== undefined) {
        problems.at(
          yaml,
          ["competencies"],
          "competencies is not allowed: src/app.yaml has strand: none, so the app is on no strand; remove it, or name the app's strand in src/app.yaml",
        );
      } else if (
        ((app.strand !== undefined && app.strand !== "none") || app.subject !== undefined) &&
        page.competencies === undefined &&
        page.recap === undefined
      ) {
        problems.at(
          yaml,
          [],
          `competencies is missing; src/app.yaml names the ${app.strand === undefined ? `subject ${app.subject}` : `strand ${app.strand}`}, so each page names the competencies of its subject that it practises, e.g. competencies: [laplace]; a page that only repeats competencies the app does not practise says recap: <subject>/<competency>, or recap: [<subject>/<competency>, …] for several, instead`,
        );
      }
      texts.check(yaml, ["title"], "plain");
      texts.check(yaml, ["description"], "plain");
      // the titles of a recap page's competencies: only of competencies it repeats
      for (const id of Object.keys(page.recapTitles ?? {})) {
        if (page.recap?.includes(id) === true) texts.check(yaml, ["recapTitles", id], "plain");
        else {
          problems.at(
            yaml,
            ["recapTitles", id],
            page.recap === undefined
              ? "recapTitles needs recap: it names the competencies the page repeats"
              : `${id} is not in recap (${page.recap.join(", ")}); give a title only to a competency the page repeats`,
          );
        }
      }
      // the component Kurztest of the mathe-explainers, which the runtime now has as a block (selftest.ts)
      page.blocks = kurztestAsSelfTest(page.blocks, components?.names.has("Kurztest") ?? false);
      const pageAnchors = new Set<string>();
      const exercises = new Map<string, Path>();
      checkBlocks(
        {
          yaml,
          texts,
          problems,
          resolveImage,
          dataFiles,
          textFiles,
          textsUsed,
          terms,
          images,
          models,
          brokenModels,
          modelsUsed,
          audio,
          anchors: pageAnchors,
          exercises,
          seeds,
          components,
          uses,
          dataUsed,
        },
        page.blocks,
        ["blocks"],
        0,
      );
      if (page.recap !== undefined) {
        // a recap page repeats competencies the app does not practise: at most MAX_RECAP_EXERCISES exercises, a
        // component's included, to check what it repeats; more is a page of the app's own competencies
        const exercisesOf = [...blockPaths(page.blocks, ["blocks"])].filter(
          ([block]) => isExercise(block) || uses.some((use) => use.block === block && use.component.exercise),
        );
        for (const [block, path] of exercisesOf.slice(MAX_RECAP_EXERCISES)) {
          const component = uses.find((use) => use.block === block && use.component.exercise);
          problems.at(
            yaml,
            path,
            `${component === undefined ? `the exercise ${block.type}` : `the exercise component ${component.component.name}`} is one too many on a recap page: it repeats ${page.recap.join(", ")} and has at most ${MAX_RECAP_EXERCISES} exercises, to check what it repeats, and the apps of ${page.recap.length === 1 ? "that competency's strand practise it" : "those competencies' strands practise them"}; remove the exercise, or make it a page of the app's own competencies`,
          );
        }
      } else if (![...allBlocks(page.blocks)].some(isExercise)) {
        problems.at(
          yaml,
          ["blocks"],
          "the page has no exercise; give it a section with an exercise: one of the question types, generated, or a language task",
        );
      }
      for (const [id, path] of exercises) {
        if (pageAnchors.has(id)) {
          problems.at(
            yaml,
            [...path, "id"],
            `${id} is also the anchor of a section of this page; give the exercise its own id`,
          );
        }
        pageAnchors.add(id);
      }
      anchors.set(`/${chapterId}/${pageId}/`, pageAnchors);
      pages.push({ ...page, id: pageId, chapter: chapterId, file });
    }
    chapters.push({
      id: chapterId,
      title: chapter.title,
      ...(chapter.summary === undefined ? {} : { summary: chapter.summary }),
      ...(chapter.selfAssessment === undefined ? {} : { selfAssessment: chapter.selfAssessment }),
      ...(chapter.scope === undefined ? {} : { scope: chapter.scope }),
      pages,
    });
  }

  // the self-assessments: each exercise found, checkable, in its scope and listed once
  if (complete) {
    for (const chapter of chapters) {
      const yaml = chapterFiles.get(chapter.id);
      if (chapter.selfAssessment === undefined || yaml === undefined) continue;
      checkAssessment(yaml, chapter.selfAssessment, chapters, chapter.id, uses, problems);
    }
  }

  // a data file that nothing names is dead: the author believes its content is in the app
  if (complete) {
    for (const id of dataFiles.keys()) {
      if (dataUsed.has(id)) continue;
      problems.file(
        `src/data/${id}.yaml`,
        `never used; no timeline, generated exercise or component prop names { data: ${id} }. Use it, or remove it (explainer-unused-data)`,
      );
    }
  }

  // a text file that nothing names is dead, as a data file is
  if (complete) {
    for (const id of textFiles.keys()) {
      if (textsUsed.has(id)) continue;
      problems.file(
        `src/texts/${id}.md`,
        `never used; no component prop or nojs names { file: ${id} }. Use it, or remove it`,
      );
    }
  }

  // links to pages of the app
  const hidden = app.chapters.length === 1;
  for (const link of texts.links) {
    const [path = "", hash] = link.href.split("#");
    const pageAnchors = anchors.get(path);
    const generated =
      path === "/" ||
      (path === "/glossar/" && terms.size > 0) ||
      (!hidden && app.chapters.some((id) => path === `/${id}/`));
    if (pageAnchors === undefined && !generated) {
      problems.at(
        link.yaml,
        link.path,
        `the link ${link.href} leads to no page of the app; write /<chapter>/<page>/, or /<chapter>/<page>/#<section>`,
        link.lang,
      );
    } else if (hash !== undefined && hash !== "" && (pageAnchors === undefined || !pageAnchors.has(hash))) {
      problems.at(link.yaml, link.path, `the link ${link.href} leads to no section of its page`, link.lang);
    }
  }

  // the scope for the tutor: with the app's, every page has its own; a page's without the app's would be lost
  for (const chapter of chapters) {
    for (const page of chapter.pages) {
      if (app.scope !== undefined && page.scope === undefined) {
        problems.file(
          page.file,
          "has no scope; src/app.yaml has one, so each page says in scope: what it teaches, in your own words from the material",
        );
      } else if (app.scope === undefined && page.scope !== undefined) {
        problems.file(
          page.file,
          "has a scope, but src/app.yaml has none; add scope: { out: [...] } to src/app.yaml, what does not belong to the scope",
        );
      }
    }
  }

  // every model is shown by a figure; one that no page reads is not shipped
  if (complete) {
    for (const model of modelList.map((name) => `models/${name}.glb`)) {
      if (models.has(model) && !modelsUsed.has(model)) {
        problems.file(
          `src/${model}`,
          "no labelled figure shows this model; name it with model: on a figure, or remove it",
        );
      }
    }
  }
  if (problems.lines.length > 0) return { problems: problems.lines, format };
  const data: Record<string, DataRecord[]> = {};
  for (const [id, yaml] of dataFiles) data[id] = yaml.value as DataRecord[];
  return {
    site: {
      app,
      chapters,
      data,
      images,
      models,
      audio,
      components: uses,
      storage: options.storage ?? "explainer",
      ...found("repository", options.repository),
      ...found("revision", options.revision),
    },
    problems: [],
    format,
  };
}

export type { BlockOf };
