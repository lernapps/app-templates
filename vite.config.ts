// The runtime package @lernapps/app-templates: format, lint with type check, unit tests, the staged files of the
// pre-commit hook, and the build of the runtime into dist/ (vp pack, run by `prepare` when an app installs the package
// from git). The template folders
// (quiz/, explainer/, interactive/) are apps of their own and checked in their own folder with `lernapps check`, as is the page that
// embeds the quiz's questions one by one (test/fixtures/question-page/) and the interactive template with the parameters
// of the address (test/fixtures/interactive-params/, laid over interactive/).
import { defineConfig } from "vite-plus";

const notCode = [
  "dist/**",
  "node_modules/**",
  "quiz/**",
  "explainer/**",
  "interactive/**",
  "test/fixtures/question-page/**",
  "test/fixtures/interactive-params/**",
  "**/*.md",
];

export default defineConfig({
  fmt: {
    printWidth: 120,
    ignorePatterns: notCode,
  },
  lint: {
    ignorePatterns: notCode,
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      "typescript/no-explicit-any": "error",
    },
  },
  test: {
    include: ["test/**/*.test.ts"],
    // the SQL fixture's own test needs the modules the explainer's plugin writes: its CI job runs it in the app
    exclude: [
      "test/fixtures/explainer-sql/**",
      "test/.sql-app-*/**",
      "test/.spreadsheet-app-*/**",
      "test/.annotated-text-app-*/**",
      "test/.explainer-app-*/**",
      "**/node_modules/**",
    ],
  },
  pack: {
    // What apps import: the engine (browser), the build step and the end-to-end tests (Node), and the questions the
    // quiz and the explainer share.
    entry: {
      // the questions of every archetype that has them (shared/questions): the quiz and the explainer build on them
      blocks: "runtime/shared/blocks/index.ts",
      questions: "runtime/shared/questions/index.ts",
      "questions-engine": "runtime/shared/questions/engine.ts",
      "questions-e2e": "runtime/shared/questions/e2e.ts",
      quiz: "runtime/quiz/engine.ts",
      "quiz-plugin": "runtime/quiz/plugin.ts",
      "quiz-e2e": "runtime/quiz/e2e.ts",
      explainer: "runtime/explainer/explainer.ts",
      "explainer-plugin": "runtime/explainer/plugin.ts",
      "explainer-e2e": "runtime/explainer/e2e.ts",
      // the hydration of an explainer's components, which the build step points the islands module of a page to
      "explainer-islands": "runtime/explainer/islands.ts",
      // the vetted SQL engine (dec-vetted-engine): in the browser, and the logic of an SQL exercise; both import the
      // modules the build step writes for an app that declares engines: [sql]
      "explainer-engine-sql": "runtime/explainer/engines/sql.ts",
      "explainer-engine-sql-logic": "runtime/explainer/engines/sql-logic.ts",
      // the spreadsheet building block (dec-spreadsheet): its components, the logic of its exercise and its formulas
      "explainer-spreadsheet": "runtime/explainer/components/spreadsheet.ts",
      "explainer-spreadsheet-logic": "runtime/explainer/components/spreadsheet-logic.ts",
      "explainer-spreadsheet-formula": "runtime/explainer/components/spreadsheet-formula.ts",
      // the annotated text building block (dec-annotated-text): its components and the logic of its marking exercise
      "explainer-annotated-text": "runtime/explainer/components/annotated-text.ts",
      "explainer-annotated-text-logic": "runtime/explainer/components/annotated-text-logic.ts",
      // the 3D model of a labelled figure (dec-labelled-figure-3d): the offer to load it, which each page with one
      // loads; its viewer is a chunk of its own that only the click imports, with three.js from the app
      "explainer-model-3d": "runtime/explainer/model/client.ts",
      interactive: "runtime/interactive/interactive.ts",
      "interactive-plugin": "runtime/interactive/plugin.ts",
      "interactive-e2e": "runtime/interactive/e2e.ts",
    },
    format: "esm",
    platform: "node",
    dts: false,
    external: [/^virtual:lernapps\//, /^three(\/|$)/],
  },
  staged: {
    // The pre-commit hook (.vite-hooks/pre-commit) formats and fixes the staged files of the runtime package and checks
    // the architecture. A template folder's code is on the ignore list above: `lernapps check --pre-push` in that folder
    // checks it.
    "*.{ts,json,vue}": "vp check --fix --no-error-on-unmatched-pattern",
    // The architecture: the generic part with each archetype's extension, `arc42 validate --strict` (scripts/arc42.ts,
    // about 3 s); any finding fails the commit. An app will run `arc42 diff --staged --strict` on its one architecture;
    // this repo holds one per archetype, so the script is its gate. CI runs it too (job architecture).
    "{*.arc42.md,.arc42ignore}": "node scripts/arc42.ts",
  },
});
