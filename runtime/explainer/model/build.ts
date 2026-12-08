// The 3D models of labelled figures at build time (dec-labelled-figure-3d), for the explainer's plugin (plugin.ts): the
// library that shows them (three.js, an optional peer in the version vetted, which only an app with a model needs), the
// module each page with a model loads (the offer to load, client.ts) and its budget. Nothing of the library loads with
// a page: the click on "3D-Modell laden" imports the viewer (viewer.ts), which brings the library from the app's own
// origin. The build measures the code the click loads, gzipped, and fails above LIBRARY_BUDGET.
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { LIBRARY_BUDGET, LIBRARY_PACKAGE, LIBRARY_VERSION, MODEL_RULE } from "./library.ts";

/** What the measure needs of a chunk of the bundle. */
interface Chunk {
  type: "chunk";
  fileName: string;
  code: string;
  isEntry: boolean;
  imports: readonly string[];
  dynamicImports: readonly string[];
}
type Bundle = Readonly<Record<string, Chunk | { type: "asset" }>>;

/** The id of the module that each page with a 3D model loads. */
export const MODEL_MODULE = "\0lernapps-explainer-model-3d";
/** Its address in the dev server. */
export const MODEL_DEV_SCRIPT = `<script type="module" src="/@id/__x00__lernapps-explainer-model-3d"></script>`;
/** The media type of a model file. */
export const MODEL_TYPE = "model/gltf-binary";

/** The client module of the models, next to the plugin: model/client.ts in the source, explainer-model-3d.mjs in dist/. */
const here = fileURLToPath(import.meta.url);
const CLIENT = here.endsWith(".ts") ? join(dirname(here), "client.ts") : join(dirname(here), "explainer-model-3d.mjs");

/** The module each page with a model loads: the offer to load, which imports the viewer on the click. */
export const modelModule = (): string =>
  `import { startModels } from ${JSON.stringify(CLIENT)};\nstartModels(document);\n`;

/**
 * What is wrong with the library in the app at `root`: missing, or in another version than the one vetted; undefined
 * when it is there.
 */
export function libraryProblem(root: string): string | undefined {
  const add = `add "${LIBRARY_PACKAGE}": "${LIBRARY_VERSION}" to the devDependencies of package.json and run npm install (${MODEL_RULE})`;
  // the package's folder as Node finds it from the app (its package.json is not among the files it exports)
  let file: string | undefined;
  try {
    const entry = createRequire(join(root, "package.json")).resolve(LIBRARY_PACKAGE);
    for (let folder = dirname(entry); folder !== dirname(folder); folder = dirname(folder)) {
      if (existsSync(join(folder, "package.json")) && folder.endsWith(join("node_modules", LIBRARY_PACKAGE))) {
        file = join(folder, "package.json");
        break;
      }
    }
  } catch {
    file = undefined;
  }
  if (file === undefined)
    return `a labelled figure shows a 3D model, which needs the library ${LIBRARY_PACKAGE}; ${add}`;
  const version = (JSON.parse(readFileSync(file, "utf8")) as { version?: string }).version;
  return version === LIBRARY_VERSION
    ? undefined
    : `the library ${LIBRARY_PACKAGE} is in version ${version ?? "?"}, but the version vetted is ${LIBRARY_VERSION}; ${add}`;
}

/**
 * The code the click on "3D-Modell laden" loads, gzipped, in bytes: the chunks that the module of the models imports
 * on demand, with what they import, without the chunks the pages load anyway.
 */
export function libraryBytes(bundle: Bundle, moduleFile: string): number {
  const chunks = new Map(
    Object.values(bundle)
      .filter((output): output is Chunk => output.type === "chunk")
      .map((chunk) => [chunk.fileName, chunk]),
  );
  // what a page loads without a click: the entries and what they import statically
  const eager = new Set<string>();
  const visit = (file: string, into: Set<string>, follow: (chunk: Chunk) => readonly string[]) => {
    if (into.has(file)) return;
    into.add(file);
    const chunk = chunks.get(file);
    for (const next of chunk === undefined ? [] : follow(chunk)) visit(next, into, follow);
  };
  for (const chunk of chunks.values()) if (chunk.isEntry) visit(chunk.fileName, eager, (one) => one.imports);
  visit(moduleFile, eager, (one) => one.imports);
  const lazy = new Set<string>();
  for (const file of chunks.get(moduleFile)?.dynamicImports ?? []) visit(file, lazy, (one) => one.imports);
  let bytes = 0;
  for (const file of lazy) {
    const chunk = chunks.get(file);
    if (chunk !== undefined && !eager.has(file)) bytes += gzipSync(chunk.code).length;
  }
  return bytes;
}

/** What the build says about the library's size, and whether it is beyond its budget. */
export function libraryReport(bytes: number): { message: string; over: boolean } {
  const kb = (value: number) => `${(value / 1000).toFixed(0)} kB`;
  return bytes > LIBRARY_BUDGET
    ? {
        message: `the 3D library (${LIBRARY_PACKAGE} ${LIBRARY_VERSION} with the viewer) is ${kb(bytes)} gzipped, more than its budget of ${kb(LIBRARY_BUDGET)} (${MODEL_RULE})`,
        over: true,
      }
    : {
        message: `lernapps explainer: the 3D library (${LIBRARY_PACKAGE} ${LIBRARY_VERSION} with the viewer) is ${kb(bytes)} gzipped, of its budget of ${kb(LIBRARY_BUDGET)}; it loads only on the click on "3D-Modell laden"`,
        over: false,
      };
}
