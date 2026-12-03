// Node filesystem implementation of FileSource (runtime/shared/files.ts). Kept separate so browser bundles importing
// files.ts never pull in node:fs.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { FileSource } from "./files.ts";

/** A FileSource backed by the local directory `root`. */
export function nodeFiles(root: string): FileSource {
  const full = (path: string) => (path === "" ? root : join(root, path));
  return {
    exists: (path) => existsSync(full(path)),
    isDirectory: (path) => {
      const target = full(path);
      return existsSync(target) && statSync(target).isDirectory();
    },
    entries: (dir) => {
      const target = full(dir);
      return existsSync(target) ? readdirSync(target).sort() : [];
    },
    readText: (path) => readFileSync(full(path), "utf8"),
    readBytes: (path) => readFileSync(full(path)),
  };
}
