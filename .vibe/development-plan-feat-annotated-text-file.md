# Development Plan: app-templates (feat/annotated-text-file branch)

*Generated on 2026-12-13 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
A long text for the annotated text building block may be a Markdown file `src/texts/<name>.md` with its credit (source,
licence, optional title, author, year) in the front matter, as an alternative to the text inline in the block. A block
names it as `{ file: <name> }`; the build resolves it (text, text with line breaks as Markdown, or the credit as one line).
The French example reads its fable from such a file.
## Key Decisions
- Resolution happens at build, before the props are checked: components know nothing of files (`dec-annotated-text-file`).
- `{ file, as }` with as text (default), markdown (default of nojs), credit; the credit is built from the front matter in each language of the app.
- Front matter fields: title, author, year (optional), source, licence (required, SPDX or gemeinfrei, author when CC BY).
- A file with problems stands in with no text so that only its own problems show; a file no block names is an error.
- The component takes a `credit` prop and shows it below the text.

## Notes
*Additional context and observations*

## Explore
### Tasks
- [ ] *Tasks will be added as they are identified*

### Completed
- [x] Created development plan file

## Plan
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Code
### Tasks
- [x] text-file.ts, load-files (src/texts/), check-page and props (resolve), schema (nojs, textFile), component credit prop, css
- [x] example: texts/la-cigale.md, used by the reader and the exercises; tests (test/text-file.test.ts); docs and arc42
- [x] `lernapps check --pre-push` on the French example (360 px wrap of a long credit fixed)

### Completed
*None yet*

## Commit
### Tasks
- [ ] One commit, push, PR, report to the user

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
