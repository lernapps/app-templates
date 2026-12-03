// The shape of the runtime (runtime/): the archetypes (quiz, explainer, interactive) build on runtime/shared and
// never on each other, and runtime/shared builds on no archetype. What two archetypes use alike, e.g. the questions of
// the quiz and of the explainer's exercises, therefore lives in runtime/shared. The package's public paths
// (package.json "exports") resolve to files, and each built path (dist/) is an entry of the build (vite.config.ts), so
// that a move inside the runtime cannot break an app that generated its src/main.ts from a template.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, test } from "vite-plus/test";

const root = join(import.meta.dirname, "..");
const runtime = join(root, "runtime");
const ARCHETYPES = ["quiz", "explainer", "interactive"];

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|vue)$/.test(name) ? [path] : [];
  });
}

/** The files a module imports or re-exports from by a relative path, resolved. */
function imports(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const specifiers = [...text.matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']*)["']/g)].map((match) => match[1] ?? "");
  return specifiers.map((specifier) => resolve(dirname(file), specifier));
}

/** The source file a resolved import names: with its extension, or as a folder's index; none for a JSON file. */
const resolveSource = (target: string): string[] =>
  [target, `${target}.ts`, join(target, "index.ts")]
    .filter((file) => file.endsWith(".ts") && existsSync(file))
    .slice(0, 1);

/** The part of the runtime a path is in: an archetype's folder, `shared`, or undefined outside the runtime. */
const partOf = (path: string): string | undefined => {
  const [part] = relative(runtime, path).split(/[\\/]/);
  return part === undefined || part.startsWith("..") ? undefined : part;
};

describe("the runtime's dependencies", () => {
  for (const part of [...ARCHETYPES, "shared"]) {
    const forbidden = part === "shared" ? ARCHETYPES : ARCHETYPES.filter((other) => other !== part);
    test(`${part} imports nothing from ${forbidden.join(", ")}`, () => {
      const found = sources(join(runtime, part)).flatMap((file) =>
        imports(file)
          .filter((target) => forbidden.includes(partOf(target) ?? ""))
          .map((target) => `${relative(root, file)} imports ${relative(root, target)}`),
      );
      expect(found, "move what both need into runtime/shared").toEqual([]);
    });
  }
});

describe("the runtime's modules", () => {
  test("do not import each other in a circle", () => {
    const files = [...ARCHETYPES, "shared"].flatMap((part) => sources(join(runtime, part)));
    const graph = new Map(files.map((file) => [file, imports(file).flatMap((target) => resolveSource(target))]));
    const circles: string[] = [];
    const done = new Set<string>();
    const walk = (file: string, trail: string[]): void => {
      const at = trail.indexOf(file);
      if (at >= 0) {
        circles.push([...trail.slice(at), file].map((name) => relative(runtime, name)).join(" -> "));
        return;
      }
      if (done.has(file)) return;
      for (const next of graph.get(file) ?? []) walk(next, [...trail, file]);
      done.add(file);
    };
    for (const file of files) walk(file, []);
    expect(circles).toEqual([]);
  });
});

describe("the modules the browser loads", () => {
  // what the build step uses is not for a page: the Markdown and formula renderers, the highlighter, the schema
  // validator, the YAML reader, the build tools, Node's own modules
  const BUILD_ONLY = /^(node:|temml|marked|highlight\.js|ajv|yaml$|vite|@babel|source-map|playwright|vue\/compiler)/;
  const ENTRIES = [
    "quiz/engine.ts",
    "shared/questions/engine.ts",
    "explainer/explainer.ts",
    "explainer/islands.ts",
    "interactive/interactive.ts",
  ];
  // a type-only import leaves nothing in the page
  const specifiers = (file: string): string[] =>
    [
      ...readFileSync(file, "utf8")
        .replace(/(?:import|export)\s+type\s*\{[^}]*\}\s*from\s*["'][^"']+["'];?/g, "")
        .matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g),
    ].map((match) => match[1] ?? "");
  const closure = (entry: string): Set<string> => {
    const seen = new Set<string>();
    const visit = (file: string): void => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const specifier of specifiers(file).filter((name) => name.startsWith("."))) {
        for (const next of resolveSource(resolve(dirname(file), specifier))) visit(next);
      }
    };
    visit(join(runtime, entry));
    return seen;
  };
  for (const entry of ENTRIES) {
    test(`${entry} loads nothing that only the build uses`, () => {
      const found = [...closure(entry)].flatMap((file) =>
        specifiers(file)
          .filter((name) => BUILD_ONLY.test(name))
          .map((name) => `${relative(runtime, file)} imports ${name}`),
      );
      expect(found, "keep build-time code out of what the page loads").toEqual([]);
    });
  }
});

describe("the package's public paths", () => {
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
    exports: Record<string, string | { types?: string; default: string }>;
  };
  const entries = new Set([
    ...[
      ...readFileSync(join(root, "vite.config.ts"), "utf8").matchAll(/^\s*"?([\w-]+)"?:\s*"(runtime\/[^"]+)",?$/gm),
    ].map((match) => match[1] ?? ""),
    ...[...readFileSync(join(root, "scripts/build-browser.ts"), "utf8").matchAll(/dist\/([\w-]+)\.mjs/g)].map(
      (match) => match[1] ?? "",
    ),
  ]);

  test("each resolves to a file of the runtime", () => {
    const missing = Object.entries(manifest.exports).flatMap(([path, target]) => {
      const file = typeof target === "string" ? target : target.types;
      return file === undefined || existsSync(join(root, file)) ? [] : [`${path} -> ${file}`];
    });
    expect(missing).toEqual([]);
  });

  test("each built path is an entry of the build", () => {
    const unbuilt = Object.entries(manifest.exports).flatMap(([path, target]) => {
      if (typeof target === "string") return [];
      const name = /^\.\/dist\/(.+)\.mjs$/.exec(target.default)?.[1];
      return name !== undefined && entries.has(name) ? [] : [`${path} -> ${target.default}`];
    });
    expect(unbuilt).toEqual([]);
  });
});
