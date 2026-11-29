// The build's check of the spreadsheet building block (dec-spreadsheet): in an app whose components use it, the size of
// its code in the bundle, gzipped, reported and held to its budget. Its code is that of this runtime's modules
// components/spreadsheet*.ts, as the app's build bundles them (from dist/ when the app installs the package); a
// component's own 20 kB (vue-component-size) leaves it out (plugin.ts).
import { gzipSync } from "node:zlib";
import type { Plugin } from "vite-plus";

/** The budget of the building block's code, gzipped, in bytes. */
export const SPREADSHEET_BUDGET = 20_000;

/** The modules of the building block, in this runtime's folder or as dist/ holds them. */
export const SPREADSHEET_MODULE =
  /[\\/](runtime[\\/]explainer[\\/]components[\\/]spreadsheet[\w-]*\.ts|dist[\\/](explainer-)?spreadsheet[\w-]*\.mjs)$/;

/** A chunk of the bundle, as far as this module reads it. */
interface Chunk {
  code: string;
  modules: Readonly<Record<string, { renderedLength: number }>>;
}

/** The part of a chunk's code that is the building block's, by the length of its modules as rendered. */
export function spreadsheetShare(chunk: Chunk): number {
  let all = 0;
  let own = 0;
  for (const [id, module] of Object.entries(chunk.modules)) {
    all += module.renderedLength;
    if (SPREADSHEET_MODULE.test(id.replace(/\?.*$/, ""))) own += module.renderedLength;
  }
  return all === 0 ? 0 : own / all;
}

/**
 * The plugin that measures the building block in generateBundle: each chunk's code gzipped, in the part that is the
 * building block's (all of a chunk of its own; of a component's chunk that holds it too, its share).
 */
export function spreadsheetBudget(): Plugin {
  return {
    name: "lernapps-explainer-spreadsheet",
    generateBundle(_options, bundle) {
      let bytes = 0;
      let used = false;
      for (const output of Object.values(bundle)) {
        if (output.type !== "chunk") continue;
        const share = spreadsheetShare(output);
        if (share === 0) continue;
        used = true;
        bytes += Math.round(gzipSync(output.code).length * share);
      }
      if (!used) return;
      const kb = (value: number) => String(Math.round(value / 100) / 10);
      this.info(
        `lernapps explainer: the spreadsheet building block is ${kb(bytes)} kB gzipped, of its budget of ${kb(SPREADSHEET_BUDGET)} kB`,
      );
      if (bytes > SPREADSHEET_BUDGET) {
        this.error(
          `the spreadsheet building block is ${kb(bytes)} kB gzipped, more than its budget of ${kb(SPREADSHEET_BUDGET)} kB; it is the runtime's code, so this is a bug of the runtime (dec-spreadsheet)`,
        );
      }
    },
  };
}
