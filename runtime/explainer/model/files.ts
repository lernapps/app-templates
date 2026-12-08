// The 3D models of an explainer (dec-labelled-figure-3d), read at build time and in the browser runtime alike: each
// models/<name>.glb in src/ with models/<name>.yaml beside it, which names its title, source, author and licence. The
// build reads the file (gltf.ts) and fails on a missing credit, a file the page could not show offline, or one beyond
// its budget; a labelled figure that names the model checks its labels against the names of its nodes.
import type { FileSource } from "../../shared/files.ts";
import { isObject, readYamlFrom, type Problems, type Texts } from "../../shared/content-core.ts";
import type { Text } from "../../shared/languages.ts";
import { inspectModel } from "./gltf.ts";

/** A 3D model of the app, by its path from src/ (models/<name>.glb). */
export interface ModelFile {
  /** The path the build reads it from (or its key in the browser runtime). */
  file: string;
  bytes: number;
  triangles: number;
  /** The names of its nodes. */
  nodes: readonly string[];
  title: Text;
  source: Text;
  author: Text;
  licence: string;
  /** What is large but allowed, for the build to say. */
  warnings: readonly string[];
}

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FIELDS = ["title", "source", "author", "licence"] as const;

/**
 * Whether src/models/ holds only models and their credits, each with the other; the names of the models (also of one
 * without its credit, which readModels leaves out).
 */
export function modelNames(files: FileSource, problems: Problems): string[] {
  const folder = "src/models";
  const names = new Set<string>();
  const entries = files.entries(folder);
  for (const entry of entries) {
    const match = /^(.+)\.(glb|yaml)$/.exec(entry);
    if (files.isDirectory(`${folder}/${entry}`) || match === null || !NAME.test(match[1] ?? "")) {
      problems.file(
        `${folder}/${entry}`,
        "not part of a model; src/models/ holds 3D models <name>.glb (binary glTF 2.0), each with <name>.yaml beside it, with a lower-case name",
      );
      continue;
    }
    const name = match[1] ?? "";
    const other = match[2] === "glb" ? `${name}.yaml` : `${name}.glb`;
    if (!entries.includes(other)) {
      problems.file(
        `${folder}/${entry}`,
        match[2] === "glb"
          ? `${other} is missing beside it: it names the model's title, source, author and licence`
          : `${other} is missing beside it: the model this file names`,
      );
    }
    // a model without its credit is one the app has, with a problem of its own
    if (match[2] === "glb") names.add(name);
  }
  return [...names].sort();
}

/**
 * The models `names` of src/models/ with their credits, each checked: its credit complete and its texts in the
 * languages of the app, its file within its budget and showable offline. `assetPath` maps models/<name>.glb to the path
 * the site keeps.
 */
export function readModels(
  files: FileSource,
  names: readonly string[],
  texts: Texts,
  problems: Problems,
  assetPath: (srcRelative: string) => string,
): Map<string, ModelFile> {
  const models = new Map<string, ModelFile>();
  for (const name of names) {
    const credit = `src/models/${name}.yaml`;
    if (!files.exists(credit)) continue;
    const yaml = readYamlFrom(files, credit, problems);
    if (yaml === undefined) continue;
    const value: unknown = yaml.value;
    if (!isObject(value)) {
      problems.file(
        credit,
        "must name the model's title, source, author and licence: title: …, source: …, author: …, licence: …",
      );
      continue;
    }
    let complete = true;
    for (const field of FIELDS) {
      if (value[field] === undefined) {
        problems.at(
          yaml,
          [],
          `${field} is missing; a model names its title, source, author and licence, which the media overview lists`,
        );
        complete = false;
      }
    }
    for (const field of Object.keys(value)) {
      if (!(FIELDS as readonly string[]).includes(field)) {
        problems.at(yaml, [field], `${field} is not allowed here; write title, source, author and licence`);
        complete = false;
      }
    }
    if (typeof value["licence"] !== "string" || value["licence"].trim() === "") {
      if (value["licence"] !== undefined)
        problems.at(yaml, ["licence"], "must be an SPDX identifier, e.g. CC-BY-4.0, or gemeinfrei");
      complete = false;
    }
    texts.check(yaml, ["title"], "plain");
    texts.check(yaml, ["source"], "credit");
    texts.check(yaml, ["author"], "name");
    const path = `src/models/${name}.glb`;
    const info = inspectModel(files.readBytes(path));
    for (const problem of info.problems) problems.file(path, problem);
    if (!complete || info.problems.length > 0) continue;
    models.set(`models/${name}.glb`, {
      file: assetPath(`models/${name}.glb`),
      bytes: info.bytes,
      triangles: info.triangles,
      nodes: info.nodes,
      title: value["title"] as Text,
      source: value["source"] as Text,
      author: value["author"] as Text,
      licence: value["licence"] as string,
      warnings: info.warnings,
    });
  }
  return models;
}
