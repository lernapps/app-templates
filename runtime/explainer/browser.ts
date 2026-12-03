// Public browser entry point (@lernapps/app-templates/explainer/browser): validates explainer content from an
// in-memory file map with the exact same schema and content rules as the Node build, and bundles it into one
// self-contained HTML document for sandboxed iframe playback or offline single-HTML download.
import type { Site } from "./content.ts";
import { checkFiles, SEEDS, type Format } from "./load-files.ts";
import { singleHtmlAssets } from "./single-assets.ts";
import { renderSingleHtml, type SingleHtmlOptions } from "./single-html.ts";
import { memoryFiles, type FileSource } from "../shared/files.ts";

export { memoryFiles, SEEDS, type FileSource, type Format, type SingleHtmlOptions, type Site };

export type FileInput = FileSource | ReadonlyMap<string, Uint8Array | string>;

export type LoadResult =
  | { ok: true; site: Site; problems: []; format: Format }
  | { ok: false; site?: undefined; problems: string[]; format: Format };

export type BundleResult =
  | { ok: true; site: Site; html: string; problems: []; format: Format }
  | { ok: false; site?: undefined; html?: undefined; problems: string[]; format: Format };

function toFileSource(input: FileInput): FileSource {
  return "readBytes" in input ? input : memoryFiles(input);
}

/** Validates an explainer's `src/` files in memory using the same schema and content checks as the build. */
export function loadAndCheck(input: FileInput, options: { seeds?: number; storage?: string } = {}): LoadResult {
  const result = checkFiles(toFileSource(input), {
    seeds: options.seeds ?? SEEDS,
    storage: options.storage ?? "practice",
  });
  if (result.site === undefined) {
    return { ok: false, problems: result.problems, format: result.format };
  }
  return { ok: true, site: result.site, problems: [], format: result.format };
}

/** Bundles a validated explainer `Site` and its files into one self-contained HTML document. */
export function bundleSingleHtml(site: Site, input: FileInput, options?: SingleHtmlOptions): string {
  return renderSingleHtml(site, toFileSource(input), singleHtmlAssets, options);
}

/** Validates files and, when valid, returns both the `Site` model and the ready-to-run single-HTML bundle. */
export function checkAndBundle(
  input: FileInput,
  options: { seeds?: number; storage?: string; singleHtml?: SingleHtmlOptions } = {},
): BundleResult {
  const source = toFileSource(input);
  const loaded = loadAndCheck(source, options);
  if (!loaded.ok) return loaded;
  return {
    ok: true,
    site: loaded.site,
    html: bundleSingleHtml(loaded.site, source, options.singleHtml),
    problems: [],
    format: loaded.format,
  };
}
