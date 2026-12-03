// Abstraction over a directory tree of content files so the same validation and rendering logic runs against Node's
// filesystem at build time and against an in-memory map (e.g. an unpacked ZIP) in the browser.

/** Read-only view of an app's files, keyed by forward-slash relative paths from the app root (e.g. "src/app.yaml"). */
export interface FileSource {
  exists(path: string): boolean;
  isDirectory(path: string): boolean;
  /** Direct children (file and folder names) inside `dir`, sorted lexicographically. */
  entries(dir: string): string[];
  readText(path: string): string;
  readBytes(path: string): Uint8Array;
}

const decoder = new TextDecoder("utf-8");
const encoder = new TextEncoder();

/** Normalises a relative path to forward slashes without leading/trailing slashes or "./". */
function cleanPath(path: string): string {
  return path
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
}

/** An in-memory FileSource built from a map of relative file paths to bytes or UTF-8 text. */
export function memoryFiles(raw: ReadonlyMap<string, Uint8Array | string>): FileSource {
  const bytes = new Map<string, Uint8Array>();
  const dirs = new Set<string>([""]);
  const children = new Map<string, Set<string>>();

  const addChild = (dir: string, name: string) => {
    let set = children.get(dir);
    if (set === undefined) {
      set = new Set();
      children.set(dir, set);
    }
    set.add(name);
  };

  for (const [rawPath, content] of raw) {
    const path = cleanPath(rawPath);
    if (path === "") continue;
    bytes.set(path, typeof content === "string" ? encoder.encode(content) : content);
    const parts = path.split("/");
    let dir = "";
    for (let i = 0; i < parts.length - 1; i++) {
      const segment = parts[i] ?? "";
      addChild(dir, segment);
      dir = dir === "" ? segment : `${dir}/${segment}`;
      dirs.add(dir);
    }
    addChild(dir, parts.at(-1) ?? "");
  }

  return {
    exists(path: string): boolean {
      const p = cleanPath(path);
      return bytes.has(p) || dirs.has(p);
    },
    isDirectory(path: string): boolean {
      return dirs.has(cleanPath(path));
    },
    entries(dir: string): string[] {
      const set = children.get(cleanPath(dir));
      return set === undefined ? [] : [...set].sort();
    },
    readText(path: string): string {
      return decoder.decode(this.readBytes(path));
    },
    readBytes(path: string): Uint8Array {
      const p = cleanPath(path);
      const data = bytes.get(p);
      if (data === undefined) throw new Error(`file not found: ${p}`);
      return data;
    },
  };
}
