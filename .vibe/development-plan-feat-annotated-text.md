# Development Plan: app-templates (feat/annotated-text branch)

*Generated on 2026-12-13 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
A building block `AnnotatedText` in the runtime (`@lernapps/app-templates/explainer/components/annotated-text`, with
`annotated-text-logic`) for reading a long text (poem, prose) with stable line numbers, marking passages by category,
margin notes, a copy of the marks, and a marking exercise that follows the exercise contract. Apps wrap it in thin
components. Plus an example page in the French example app (`explainer/examples/franzoesisch`, page la-cigale), the architecture decision, README and tests.
Requested by the orchestrator session for the German explainers (lernapps/apps#488); agreed mockup; all technical
artefacts in English.

## Key Decisions
- Shared Vue building block in the runtime, not a block type: blocks are static and readable without JS (dec-spreadsheet precedent).
- Name: `AnnotatedText`, logic factory `markingExercise`, wrappers in apps are the app's own names.
- The text is a prop of the component block (a learner text, a map by language): one text line per source line, a blank line ends a stanza. A file source is later work.
- Line numbers: the text's own lines (verse, or the lines of the school edition for prose); a number every `numberEvery` lines (default 5). Long lines wrap with a hanging indent, the count stays.
- Solutions are quoted passages; the build fails when a quote is missing or occurs twice. `check` is true/false; `reason` says "n of m" and names missed passages only roughly (line range); extra marks are named.
- Notes are only a memory aid: never part of the answer, never checked, only on the device, at most 300 characters. Marks and reading position are kept per text on the device through `@lernapps/tooling/storage` (outside the exercise).
- Out of v1: font size, footnotes, headings in the text, several categories per passage, overview of notes across texts, side by side view.
- Selection: native selection snapped to word boundaries, categories in a sticky dock at the bottom (mockup).

## Notes
- No node_modules at start: `npm ci` in the root and `npm install` in explainer/.
- Orchestrator's open question (file as source of props): answered by the text prop.

## Explore
### Tasks
- [x] Read the spreadsheet building block commit as the model (files, budget plugin, fixtures, CI)
- [x] Read the component build rules, exercise contract, storage wrapper

### Completed
- [x] Created development plan file

## Plan
### Tasks
- [x] Files: annotated-text-model/logic/texts/component, css, package exports, vite pack entries, budget plugin, detect
- [x] Fixture app test/fixtures/explainer-annotated-text and test/annotated-text.test.ts, CI matrix
- [x] Example page la-cigale in explainer/examples/franzoesisch
- [x] arc42 decision + building block, README

### Completed
*None yet*

## Code
### Tasks
- [x] model + logic + unit tests (test/annotated-text.test.ts, 18 tests)
- [x] Vue component + css (hydration needs `null`, not `""`, as an empty child; no headings inside a component)
- [x] wrappers and the example page in the existing French example app (no separate app, no extra CI job), build test test/annotated-text-app.test.ts
- [x] e2e check of the building block in runtime/explainer/e2e.ts (360 px, keyboard, label, note, exercise)
- [x] docs: dec-annotated-text, bb-annotated-text, README; `node scripts/arc42.ts` clean
- [x] `lernapps check --pre-push` on the example app passes (12 rules, no findings); full `vp test run` 858 passed

### Completed
- Shared budget plugin `block-budget.ts`; spreadsheet-build.ts is now a thin wrapper.
- bb-spreadsheet path narrowed to spreadsheet.ts so that the two blocks do not overlap (arc42 W018).

## Commit
### Tasks
- [ ] One commit with .vibe, push, open PR, notify the user and the orchestrator session

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
