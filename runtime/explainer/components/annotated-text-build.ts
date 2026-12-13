// The build's check of the annotated text building block (dec-annotated-text): in an app whose components use it, the
// size of its code in the bundle, gzipped, reported and held to its budget (block-budget.ts). Its code is that of this
// runtime's modules components/annotated-text*.ts, as the app's build bundles them (from dist/ when the app installs the
// package); a component's own 20 kB (vue-component-size) leaves it out (plugin.ts).
import type { Plugin } from "vite-plus";
import { blockBudget, blockShare, type Block, type Chunk } from "./block-budget.ts";

/** The budget of the building block's code, gzipped, in bytes. */
export const ANNOTATED_TEXT_BUDGET = 20_000;

/** The modules of the building block, in this runtime's folder or as dist/ holds them. */
export const ANNOTATED_TEXT_MODULE =
  /[\\/](runtime[\\/]explainer[\\/]components[\\/]annotated-text[\w-]*\.ts|dist[\\/](explainer-)?annotated-text[\w-]*\.mjs)$/;

const ANNOTATED_TEXT: Block = {
  name: "annotated text",
  decision: "dec-annotated-text",
  module: ANNOTATED_TEXT_MODULE,
  budget: ANNOTATED_TEXT_BUDGET,
};

/** The part of a chunk's code that is the building block's, by the length of its modules as rendered. */
export const annotatedTextShare = (chunk: Chunk): number => blockShare(ANNOTATED_TEXT, chunk);

/** The plugin that measures the building block in generateBundle. */
export const annotatedTextBudget = (): Plugin => blockBudget(ANNOTATED_TEXT);
