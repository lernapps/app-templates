// The build's check of the spreadsheet building block (dec-spreadsheet): in an app whose components use it, the size of
// its code in the bundle, gzipped, reported and held to its budget (block-budget.ts). Its code is that of this runtime's
// modules components/spreadsheet*.ts, as the app's build bundles them (from dist/ when the app installs the package); a
// component's own 20 kB (vue-component-size) leaves it out (plugin.ts).
import type { Plugin } from "vite-plus";
import { blockBudget, blockShare, type Block, type Chunk } from "./block-budget.ts";

/** The budget of the building block's code, gzipped, in bytes. */
export const SPREADSHEET_BUDGET = 20_000;

/** The modules of the building block, in this runtime's folder or as dist/ holds them. */
export const SPREADSHEET_MODULE =
  /[\\/](runtime[\\/]explainer[\\/]components[\\/]spreadsheet[\w-]*\.ts|dist[\\/](explainer-)?spreadsheet[\w-]*\.mjs)$/;

const SPREADSHEET: Block = {
  name: "spreadsheet",
  decision: "dec-spreadsheet",
  module: SPREADSHEET_MODULE,
  budget: SPREADSHEET_BUDGET,
};

/** The part of a chunk's code that is the building block's, by the length of its modules as rendered. */
export const spreadsheetShare = (chunk: Chunk): number => blockShare(SPREADSHEET, chunk);

/** The plugin that measures the building block in generateBundle. */
export const spreadsheetBudget = (): Plugin => blockBudget(SPREADSHEET);
