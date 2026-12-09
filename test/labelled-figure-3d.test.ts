// A labelled figure with a 3D model (dec-labelled-figure-3d): the build reads the model (a GLB file the page can show
// offline, within its budget), checks that each label names one of its nodes, offers it on the page with its size, lists
// it on the media overview, and builds the viewer as a chunk of its own that only the click loads, within its budget.
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { build } from "vite-plus";
import { cellModel } from "../scripts/cell-model.ts";
import { checkMaterial, type BlockChecks } from "../runtime/shared/blocks/validate.ts";
import { renderMaterial, type MaterialContext } from "../runtime/shared/blocks/render.ts";
import type { MaterialBlock } from "../runtime/shared/blocks/block.ts";
import type { Text } from "../runtime/shared/languages.ts";
import {
  imageSize,
  inspectModel,
  MODEL_BYTES,
  MODEL_TEXTURE,
  MODEL_TRIANGLES,
} from "../runtime/explainer/model/gltf.ts";
import { libraryBytes, libraryReport } from "../runtime/explainer/model/build.ts";
import { LIBRARY_BUDGET } from "../runtime/explainer/model/library.ts";
import { placeMarkers, type ViewPoint } from "../runtime/explainer/model/anchors.ts";
import { ContentError, loadSite } from "../runtime/explainer/load.ts";
import { mediaOf } from "../runtime/explainer/media.ts";
import { renderSite } from "../runtime/explainer/render.ts";
import { bundleSingleHtml } from "../runtime/explainer/browser.ts";
import { explainer } from "../runtime/explainer/plugin.ts";

const fixture = join(import.meta.dirname, "../explainer/examples/biologie/src");
const repository = join(import.meta.dirname, "..");

/** A GLB file of the JSON `json` and the binary chunk `bin`. */
function glb(json: unknown, bin: Uint8Array = new Uint8Array(0)): Uint8Array {
  let text = new TextEncoder().encode(JSON.stringify(json));
  text = Uint8Array.from([...text, ...Array.from({ length: (4 - (text.length % 4)) % 4 }, () => 0x20)]);
  const padded = Uint8Array.from([...bin, ...Array.from({ length: (4 - (bin.length % 4)) % 4 }, () => 0)]);
  const total = 12 + 8 + text.length + (padded.length > 0 ? 8 + padded.length : 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, text.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.set(text, 20);
  if (padded.length > 0) {
    view.setUint32(20 + text.length, padded.length, true);
    view.setUint32(24 + text.length, 0x004e4942, true);
    out.set(padded, 28 + text.length);
  }
  return out;
}

/** The header of a PNG image of `width` × `height`. */
function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x89504e47);
  view.setUint32(4, 0x0d0a1a0a);
  view.setUint32(8, 13);
  view.setUint32(12, 0x49484452);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

const asset = { version: "2.0" };

describe("the build reads a model", () => {
  test("the sample cell: its nodes, its triangles, within its budget", () => {
    const info = inspectModel(cellModel());
    expect(info.problems).toEqual([]);
    expect(info.nodes).toEqual([
      "Zellmembran",
      "Zellkern",
      "Mitochondrium",
      "Golgi-Apparat",
      "Endoplasmatisches-Retikulum",
      "Ribosomen",
      "Zellmembran-Punkt",
    ]);
    expect(info.triangles).toBeGreaterThan(1000);
    expect(info.triangles).toBeLessThan(MODEL_TRIANGLES);
    expect(info.bytes).toBeLessThan(MODEL_BYTES);
    // the fixture's file is the one the script writes
    expect(Buffer.from(readFileSync(join(fixture, "models/zelle.glb"))).equals(Buffer.from(cellModel()))).toBe(true);
  });

  test("a file that is no GLB, or no glTF 2.0", () => {
    expect(inspectModel(new TextEncoder().encode('{ "asset": {} } and more')).problems[0]).toContain("is no GLB file");
    expect(inspectModel(glb({ asset: { version: "1.0" } })).problems).toEqual([
      "is no glTF 2.0 model; export it as glTF 2.0 (.glb)",
    ]);
  });

  test("a buffer or a texture at an address of its own: the page would load it from elsewhere", () => {
    const problems = inspectModel(
      glb({ asset, buffers: [{ uri: "https://example.org/cell.bin", byteLength: 4 }], images: [{ uri: "skin.png" }] }),
    ).problems;
    expect(problems).toEqual([
      "buffer 0 is at an address of its own (https://example.org/cell.bin); export the model as one .glb file with everything embedded",
      "texture 0 is at an address of its own (skin.png); export the model as one .glb file with its textures embedded",
    ]);
  });

  test("an extension that needs a decoder fails; one the loader reads does not", () => {
    expect(inspectModel(glb({ asset, extensionsRequired: ["KHR_draco_mesh_compression"] })).problems).toEqual([
      "requires the extension KHR_draco_mesh_compression, which needs a decoder of its own; export the model without it (no Draco, meshopt or KTX2 compression)",
    ]);
    expect(inspectModel(glb({ asset, extensionsRequired: ["KHR_texture_transform"] })).problems).toEqual([]);
  });

  test("triangles beyond the budget, each use of a mesh counted", () => {
    const json = {
      asset,
      scene: 0,
      scenes: [{ nodes: [0, 1] }],
      nodes: [
        { name: "a", mesh: 0 },
        { name: "b", mesh: 0 },
      ],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
      accessors: [{ count: 3 }, { count: (MODEL_TRIANGLES / 2 + 1) * 3 }],
    };
    const info = inspectModel(glb(json));
    expect(info.triangles).toBe(MODEL_TRIANGLES + 2);
    expect(info.problems[0]).toContain(`more than ${MODEL_TRIANGLES}`);
  });

  test("a texture longer than its budget, read from its header", () => {
    expect(imageSize(png(4096, 1024))).toEqual({ width: 4096, height: 1024 });
    const texture = png(MODEL_TEXTURE * 2, 16);
    const json = {
      asset,
      images: [{ bufferView: 0, mimeType: "image/png" }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: texture.length }],
      buffers: [{ byteLength: texture.length }],
    };
    const info = inspectModel(glb(json, texture));
    expect(info.texture).toBe(MODEL_TEXTURE * 2);
    expect(info.problems[0]).toContain(`more than ${MODEL_TEXTURE}`);
  });

  test("a file beyond its budget fails; one beyond the warning only warns", () => {
    expect(inspectModel(glb({ asset }, new Uint8Array(MODEL_BYTES))).problems[0]).toContain(
      "more than its budget of 3.0 MB",
    );
    const large = inspectModel(glb({ asset }, new Uint8Array(1_600_000)));
    expect(large.problems).toEqual([]);
    expect(large.warnings[0]).toContain("1.6 MB");
  });
});

const NODES = ["Zellmembran", "Zellkern", "Ribosomen", "Ribosomen"];

/** A labelled figure with the model models/zelle.glb, its labels `labels`. */
const figure = (labels: unknown[], extra: Record<string, unknown> = {}): MaterialBlock<Text> =>
  ({
    type: "labelled-figure",
    image: "images/zelle.svg",
    alt: "Eine Zelle",
    source: "eigene Zeichnung",
    licence: "CC0-1.0",
    model: "models/zelle.glb",
    labels,
    ...extra,
  }) as MaterialBlock<Text>;

const checks = (modelNodes?: BlockChecks["modelNodes"]): BlockChecks => ({
  languages: ["de"],
  imageExists: () => true,
  ...(modelNodes === undefined ? {} : { modelNodes }),
});
const explainerChecks = checks((model) => (model === "models/zelle.glb" ? NODES : undefined));
const messages = (block: MaterialBlock<Text>, with_: BlockChecks = explainerChecks) =>
  checkMaterial([block], with_).map((problem) => `${problem.path.join(".")}: ${problem.message}`);

describe("each label of a figure with a model names a node of it", () => {
  test("a figure whose labels name its nodes is valid", () => {
    expect(
      messages(
        figure([
          { x: 1, y: 2, text: "Zellmembran", node: "Zellmembran" },
          { x: 3, y: 4, text: "Zellkern", node: "Zellkern" },
        ]),
      ),
    ).toEqual([]);
  });

  test("a label without node, with a node the model lacks, with one it has twice, or one named twice", () => {
    expect(
      messages(
        figure([
          { x: 1, y: 2, text: "Zellmembran" },
          { x: 1, y: 2, text: "Vakuole", node: "Vakuole" },
          { x: 1, y: 2, text: "Ribosom", node: "Ribosomen" },
          { x: 1, y: 2, text: "Zellkern", node: "Zellkern" },
          { x: 1, y: 2, text: "Kern", node: "Zellkern" },
        ]),
      ),
    ).toEqual([
      "0.labels.0: node is missing; with a model, each label names the part it stands for: one of Zellmembran, Zellkern, Ribosomen, Ribosomen",
      "0.labels.1.node: Vakuole is no node of models/zelle.glb; name one of Zellmembran, Zellkern, Ribosomen, Ribosomen",
      "0.labels.2.node: models/zelle.glb has 2 nodes named Ribosomen; give each part a name of its own in the model",
      "0.labels.4.node: Zellkern is named by two labels; give each part one label",
    ]);
  });

  test("a label's at names a node of the model, once; without a model neither node nor at", () => {
    expect(
      messages(
        figure([
          { x: 1, y: 2, text: "Zellmembran", node: "Zellmembran", at: "Zellkern" },
          { x: 1, y: 2, text: "Zellkern", node: "Zellkern", at: "Punkt" },
          { x: 1, y: 2, text: "Ribosom", node: "Zellmembran", at: "Ribosomen" },
        ]),
      ),
    ).toEqual([
      "0.labels.1.at: Punkt is no node of models/zelle.glb; name the empty that marks the place of the marker, one of Zellmembran, Zellkern, Ribosomen, Ribosomen",
      "0.labels.2.node: Zellmembran is named by two labels; give each part one label",
      "0.labels.2.at: models/zelle.glb has 2 nodes named Ribosomen; give the empty a name of its own in the model",
    ]);
    expect(messages(figure([{ x: 1, y: 2, text: "Zellkern", at: "Zellkern" }], { model: undefined }))).toEqual([
      "0.labels.0.at: names a point of a 3D model, but the figure has none; add model: models/<name>.glb, or leave at out",
    ]);
  });

  test("a model the app does not have", () => {
    expect(messages(figure([{ x: 1, y: 2, text: "a", node: "a" }], { model: "models/herz.glb" }))).toEqual([
      "0.model: models/herz.glb is missing: put the file into src/models/, with models/herz.yaml beside it",
    ]);
  });

  test("a node without a model", () => {
    expect(messages(figure([{ x: 1, y: 2, text: "Zellkern", node: "Zellkern" }], { model: undefined }))).toEqual([
      "0.labels.0.node: names a part of a 3D model, but the figure has none; add model: models/<name>.glb, or leave node out",
    ]);
  });

  test("a model where only an image shows (a quiz)", () => {
    expect(messages(figure([{ x: 1, y: 2, text: "Zellkern", node: "Zellkern" }]), checks())).toEqual([
      "0.model: a 3D model shows only on a page of an explainer; leave model out here, the image shows as it is",
    ]);
  });
});

/** A copy of the biology fixture as an app's root, its src/ changed by `change`. */
function app(change: (src: string) => void = () => undefined): string {
  const root = mkdtempSync(join(tmpdir(), "labelled-figure-3d-"));
  cpSync(fixture, join(root, "src"), { recursive: true });
  change(join(root, "src"));
  return root;
}

const problemsOf = (root: string): readonly string[] => {
  try {
    loadSite(root, 0);
  } catch (error) {
    if (error instanceof ContentError) return error.problems;
    throw error;
  }
  return [];
};

describe("src/models/", () => {
  test("the fixture is valid, its model read with its credit", () => {
    const site = loadSite(app(), 0);
    const model = site.models?.get("models/zelle.glb");
    expect(model?.licence).toBe("CC0-1.0");
    expect(model?.nodes).toContain("Zellkern");
  });

  test("a model without its credit, a credit without its model, a file of another kind", () => {
    const root = app((src) => {
      rmSync(join(src, "models/zelle.yaml"));
      writeFileSync(join(src, "models/herz.yaml"), "title: Herz\n");
      writeFileSync(join(src, "models/notiz.txt"), "");
    });
    expect(problemsOf(root)).toEqual([
      "src/models/herz.yaml: herz.glb is missing beside it: the model this file names",
      "src/models/notiz.txt: not part of a model; src/models/ holds 3D models <name>.glb (binary glTF 2.0), each with <name>.yaml beside it, with a lower-case name",
      "src/models/zelle.glb: zelle.yaml is missing beside it: it names the model's title, source, author and licence",
    ]);
  });

  test("a credit without its author", () => {
    const root = app((src) => {
      const credit = readFileSync(join(src, "models/zelle.yaml"), "utf8");
      writeFileSync(join(src, "models/zelle.yaml"), credit.replace("author: lernapps.net\n", ""));
    });
    expect(problemsOf(root)).toEqual([
      "src/models/zelle.yaml:2: author is missing; a model names its title, source, author and licence, which the media overview lists",
    ]);
  });

  test("a model no figure shows", () => {
    const root = app((src) => {
      cpSync(join(src, "models/zelle.glb"), join(src, "models/herz.glb"));
      cpSync(join(src, "models/zelle.yaml"), join(src, "models/herz.yaml"));
    });
    expect(problemsOf(root)).toEqual([
      "src/models/herz.glb: no labelled figure shows this model; name it with model: on a figure, or remove it",
    ]);
  });

  test("a label that names no node of the model, on the page", () => {
    const root = app((src) => {
      const page = readFileSync(join(src, "zelle/bau.yaml"), "utf8");
      writeFileSync(join(src, "zelle/bau.yaml"), page.replace("node: Zellkern,", "node: Kern,"));
    });
    expect(problemsOf(root).join("\n")).toContain(
      "Kern is no node of models/zelle.glb; name one of Zellmembran, Zellkern, Mitochondrium, Golgi-Apparat, Endoplasmatisches-Retikulum, Ribosomen",
    );
  });
});

describe("the page offers the model", () => {
  const context = (model: MaterialContext["model"]): MaterialContext => ({
    lang: "de",
    href: (image) => image,
    ...(model === undefined ? {} : { model }),
  });
  const block = figure([{ x: 10, y: 20, text: "Zellkern", node: "Zellkern" }]);

  test("with its address, its size and that of the library, the node of each marker, and a hidden button under the image", () => {
    const html = renderMaterial(
      [block],
      context(() => ({ href: "../models/zelle.glb", bytes: 354420, library: "155000" })),
    );
    expect(html).toContain('data-model="../models/zelle.glb" data-model-bytes="354420" data-library-bytes="155000"');
    expect(html).toContain(
      '<span class="block-marker" style="left: 10%; top: 20%" data-node="Zellkern" aria-hidden="true">1</span>',
    );
    expect(html).toContain('<li data-node="Zellkern">Zellkern</li>');
    expect(html).toContain(
      '</div><div class="block-model-bar block-model-offer" hidden><button type="button" class="block-model-load">3D-Modell laden</button></div>',
    );
  });

  test("where no viewer comes with the page, the figure is its image as before", () => {
    const html = renderMaterial([block], context(undefined));
    expect(html).not.toContain("data-model");
    expect(html).not.toContain("data-node");
    expect(html).not.toContain("block-model-load");
  });

  test("only the pages with a model load the model module; the single-HTML bundle offers none", () => {
    const site = loadSite(app(), 0);
    const pages = renderSite(site, new Map(), new Map(), undefined, { libraryBytes: 155000 });
    const offering = pages.filter((page) => page.models).map((page) => page.route.path);
    expect(offering).toEqual(["zelle/bau/", "zelle/teile/", "en/zelle/bau/", "en/zelle/teile/"]);
    const bau = pages.find((page) => page.route.path === "zelle/bau/");
    expect(bau?.body).toContain('data-library-bytes="155000"');
  });

  test("the media overview lists the model with its title, author, source and licence, and the page that shows it", () => {
    const site = loadSite(app(), 0);
    const model = mediaOf(site).find((item) => item.kind === "model");
    expect(model?.name).toBe("models/zelle.glb");
    expect(model?.uses.map((use) => use.page.id)).toEqual(["bau", "teile"]);
    const overview = renderSite(site).find((page) => page.route.path === "medien/")?.body ?? "";
    expect(overview).toContain("<h2>3D-Modelle</h2>");
    expect(overview).toContain("Urheber: lernapps.net.");
    expect(overview).toContain("Lizenz: CC0-1.0.");
  });
});

describe("the library loads only on the click, within its budget", () => {
  const chunk = (
    fileName: string,
    code: string,
    extra: Partial<{ isEntry: boolean; imports: string[]; dynamicImports: string[] }> = {},
  ) => ({
    type: "chunk" as const,
    fileName,
    code,
    isEntry: false,
    imports: [],
    dynamicImports: [],
    ...extra,
  });

  test("counts the chunks the model module imports on demand, not those the pages load anyway", () => {
    const bundle = {
      "main.js": chunk("main.js", "main", { isEntry: true, imports: ["shared.js"] }),
      "shared.js": chunk("shared.js", "x".repeat(5000)),
      "model-3d.js": chunk("model-3d.js", "offer", { imports: ["shared.js"], dynamicImports: ["viewer.js"] }),
      "viewer.js": chunk("viewer.js", "viewer", { imports: ["three.js", "shared.js"] }),
      "three.js": chunk("three.js", "three"),
      "zelle.glb": { type: "asset" as const },
    };
    const bytes = libraryBytes(bundle, "model-3d.js");
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(100);
  });

  test("beyond its budget the build fails", () => {
    expect(libraryReport(LIBRARY_BUDGET + 1).over).toBe(true);
    expect(libraryReport(LIBRARY_BUDGET).over).toBe(false);
  });

  test("the single-HTML bundle shows the figure as its image", () => {
    const files = new Map<string, Uint8Array | string>();
    const add = (dir: string, prefix: string) => {
      for (const name of require("node:fs").readdirSync(dir, { withFileTypes: true }) as {
        name: string;
        isDirectory(): boolean;
      }[]) {
        if (name.isDirectory()) add(join(dir, name.name), `${prefix}${name.name}/`);
        else files.set(`${prefix}${name.name}`, readFileSync(join(dir, name.name)));
      }
    };
    add(fixture, "src/");
    const site = loadSite(app(), 0);
    const html = bundleSingleHtml(site, files);
    expect(html).toContain("block-labelled");
    expect(html).not.toContain("data-model");
  });

  test("a build of the fixture: the model in dist/, the module only on its page, the library measured", async () => {
    const root = app();
    symlinkSync(join(repository, "node_modules"), join(root, "node_modules"), "dir");
    writeFileSync(join(root, "package.json"), '{ "name": "zelle", "private": true, "type": "module" }\n');
    writeFileSync(
      join(root, "index.html"),
      '<!doctype html>\n<html lang="de">\n  <head>\n    <meta charset="utf-8" />\n    <script type="module" src="/src/main.ts"></script>\n  </head>\n  <body>\n    <!-- explainer -->\n  </body>\n</html>\n',
    );
    writeFileSync(join(root, "src/main.ts"), 'document.documentElement.dataset["js"] = "on";\n');
    await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [explainer()] });
    expect(
      readFileSync(join(root, "dist/models/zelle.glb")).equals(readFileSync(join(fixture, "models/zelle.glb"))),
    ).toBe(true);
    const bau = readFileSync(join(root, "dist/zelle/bau/index.html"), "utf8");
    const start = readFileSync(join(root, "dist/index.html"), "utf8");
    expect(bau).toMatch(/<script type="module" crossorigin src="[^"]*model-3d-[^"]*\.js"><\/script>/);
    expect(start, "a page without a model loads nothing of it").not.toContain("model-3d-");
    const library = Number(/data-library-bytes="(\d+)"/.exec(bau)?.[1]);
    expect(library).toBeGreaterThan(50_000);
    expect(library).toBeLessThanOrEqual(LIBRARY_BUDGET);
    expect(existsSync(join(root, "dist/medien/index.html"))).toBe(true);
  }, 120_000);
});

describe("the markers on the model do not depend on the poster", () => {
  const point = (x: number, y: number, visible = true): ViewPoint => ({ x, y, visible });

  test("each sits on a visible point of its part, the nearest to its middle", () => {
    const chosen = placeMarkers(
      [
        { points: [point(0, 0, false), point(48, 50), point(90, 90)], middle: { x: 50, y: 50 } },
        { points: [point(200, 200), point(160, 160)], middle: { x: 150, y: 150 } },
      ],
      40,
    );
    expect(chosen).toEqual([1, 1]);
  });

  test("a marker keeps apart from those before it and from fixed ones, on its next point", () => {
    // a shell and a part in its middle: both middles are the same; the second marker moves away
    const shell = { points: [point(100, 100), point(100, 30), point(170, 100)], middle: { x: 100, y: 100 } };
    const core = { points: [point(100, 100), point(110, 100), point(100, 135)], middle: { x: 100, y: 100 } };
    expect(placeMarkers([shell, core], 40)).toEqual([0, 2]);
    // a fixed marker at the middle: the shell moves to its next point
    expect(placeMarkers([{ fixed: { x: 100, y: 100 } }, shell], 40)).toEqual([undefined, 1]);
  });

  test("a shell one sees through sits on its rim, the visible point farthest from its middle", () => {
    const shell = {
      points: [point(100, 100), point(100, 30), point(160, 100)],
      middle: { x: 100, y: 100 },
      shell: true,
    };
    expect(placeMarkers([shell], 40)).toEqual([1]);
  });

  test("a part the view hides sits at its middle; with no point far enough, the farthest one", () => {
    expect(placeMarkers([{ points: [point(1, 1, false)], middle: { x: 5, y: 5 } }], 40)).toEqual([undefined]);
    expect(
      placeMarkers(
        [
          { points: [point(0, 0)], middle: { x: 0, y: 0 } },
          { points: [point(5, 0), point(20, 0)], middle: { x: 0, y: 0 } },
        ],
        40,
      ),
    ).toEqual([0, 1]);
  });
});
