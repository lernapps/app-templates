// The build's hint on tables wider than a phone (lernapps/apps#417): such a table scrolls sideways on a phone, with a
// note and a shadow (blocks.css, table-client.ts), but reads better with fewer columns, shorter words or as a list.
// A hint, no problem: the table works.
import { PHONE_COLUMN, tableWidth } from "../shared/blocks/table-width.ts";
import { inLanguage } from "../shared/languages.ts";
import type { Block, Site } from "./content.ts";
import { allBlocks, contentPages } from "./routes.ts";

/** The blocks of a block's material (a task's figures and tables). */
const materialOf = (block: Block): readonly Block[] =>
  "material" in block && Array.isArray(block.material) ? (block.material as readonly Block[]) : [];

/** The note of the build on the tables of the app wider than a phone in any of its languages, or none. */
export function wideTableHint(site: Site): string | undefined {
  const wide = contentPages(site).flatMap((page) =>
    [...allBlocks(page.blocks)].flatMap((outer) =>
      [outer, ...materialOf(outer)].flatMap((block) => {
        if (block.type !== "table") return [];
        const widest = Math.max(...site.app.languages.map((lang) => tableWidth(block, lang)));
        if (widest <= PHONE_COLUMN) return [];
        const columns = block.header?.length ?? block.rows[0]?.length ?? 0;
        return [`${page.file} „${inLanguage(block.caption, site.app.languages[0] ?? "de")}“ (${columns} columns)`];
      }),
    ),
  );
  if (wide.length === 0) return undefined;
  return `lernapps explainer: ${wide.length} table${wide.length === 1 ? " is" : "s are"} wider than a phone (360 px) and scroll${wide.length === 1 ? "s" : ""} sideways there: ${wide.join(", ")}; fewer columns, shorter words or a list read better`;
}
