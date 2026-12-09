// A table wider than its column (lernapps/apps#417, found in biology apps at 360 px): it scrolls sideways in its own box,
// which the keyboard reaches, with a shadow at the edge where it goes on and a short note above it that shows while it is
// wider than its box; its cells break their words. The build notes a table that hardly fits a phone, as a hint.
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { renderMaterial, type MaterialBlock } from "../runtime/shared/blocks/index.ts";
import { loadSite } from "../runtime/explainer/load.ts";
import { wideTableHint } from "../runtime/explainer/wide-tables.ts";

const fixtures = join(import.meta.dirname, "fixtures");

/** The content of the fixture `name`, loaded as an app's src/. */
function site(name: string) {
  const root = mkdtempSync(join(tmpdir(), "blocks-table-"));
  cpSync(join(fixtures, name), join(root, "src"), { recursive: true });
  return loadSite(root, 0);
}

const table = (columns: number, cell = "Wert"): MaterialBlock<string> => ({
  type: "table",
  caption: "Eine Tabelle",
  header: Array.from({ length: columns }, (_cell, index) => `Spalte ${index + 1}`),
  rows: [Array.from({ length: columns }, () => cell)],
});

describe("a table that may be wider than its column", () => {
  test("scrolls in its own box, which the keyboard reaches and a screen reader names by the caption", () => {
    const html = renderMaterial([table(3)], { lang: "de", href: (image) => image });
    expect(html).toContain('<div class="block-table" role="region" aria-label="Eine Tabelle" tabindex="0">');
  });

  test("has a note in the page's language that it goes on sideways, hidden until the browser finds it wider", () => {
    const german = renderMaterial([table(3)], { lang: "de", href: (image) => image });
    expect(german).toMatch(/<p class="block-table-more" aria-hidden="true" hidden>[^<]*seitlich[^<]*<\/p>/);
    const english = renderMaterial([table(3)], { lang: "en", href: (image) => image });
    expect(english).toMatch(/<p class="block-table-more" aria-hidden="true" hidden>[^<]*sideways[^<]*<\/p>/);
  });
});

describe("the build's hint on wide tables", () => {
  test("none for tables that fit a phone", () => {
    expect(wideTableHint(site("explainer-all-blocks"))).toBeUndefined();
  });

  test("names a table with many columns or long words by its file and caption", () => {
    const hint = wideTableHint(site("../../explainer/examples/biologie/src"));
    expect(hint).toBe(
      "lernapps explainer: 1 table is wider than a phone (360 px) and scrolls sideways there: src/zelle/teile.yaml „Die Organellen im Vergleich“ (7 columns); fewer columns, shorter words or a list read better",
    );
  });
});
