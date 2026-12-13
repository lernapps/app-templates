// The build's check of a building block of this runtime (dec-spreadsheet, dec-annotated-text): in an app whose components
// use it, the size of its code in the bundle, gzipped, reported and held to its budget. Its code is that of the
// runtime's modules, as the app's build bundles them (from dist/ when the app installs the package); a component's own
// 20 kB (vue-component-size) leaves it out (plugin.ts).
import { gzipSync } from "node:zlib";
import type { Plugin } from "vite-plus";

/** A chunk of the bundle, as far as this module reads it. */
export interface Chunk {
  code: string;
  modules: Readonly<Record<string, { renderedLength: number }>>;
}

/** A building block: how its modules are recognised, what it is called, the decision, its budget in bytes. */
export interface Block {
  name: string;
  decision: string;
  module: RegExp;
  budget: number;
}

/** The part of a chunk's code that is the building block's, by the length of its modules as rendered. */
export function blockShare(block: Block, chunk: Chunk): number {
  let all = 0;
  let own = 0;
  for (const [id, module] of Object.entries(chunk.modules)) {
    all += module.renderedLength;
    if (block.module.test(id.replace(/\?.*$/, ""))) own += module.renderedLength;
  }
  return all === 0 ? 0 : own / all;
}

/**
 * The plugin that measures the building block in generateBundle: each chunk's code gzipped, in the part that is the
 * building block's (all of a chunk of its own; of a component's chunk that holds it too, its share).
 */
export function blockBudget(block: Block): Plugin {
  return {
    name: `lernapps-explainer-${block.name.replace(/\s+/g, "-")}`,
    generateBundle(_options, bundle) {
      let bytes = 0;
      let used = false;
      for (const output of Object.values(bundle)) {
        if (output.type !== "chunk") continue;
        const share = blockShare(block, output);
        if (share === 0) continue;
        used = true;
        bytes += Math.round(gzipSync(output.code).length * share);
      }
      if (!used) return;
      const kb = (value: number) => String(Math.round(value / 100) / 10);
      this.info(
        `lernapps explainer: the ${block.name} building block is ${kb(bytes)} kB gzipped, of its budget of ${kb(block.budget)} kB`,
      );
      if (bytes > block.budget) {
        this.error(
          `the ${block.name} building block is ${kb(bytes)} kB gzipped, more than its budget of ${kb(block.budget)} kB; it is the runtime's code, so this is a bug of the runtime (${block.decision})`,
        );
      }
    },
  };
}
