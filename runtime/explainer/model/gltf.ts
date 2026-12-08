// What the build reads from a 3D model of a labelled figure (dec-labelled-figure-3d): a binary glTF 2.0 file (GLB) in
// src/models/ of the app. Pure and without Node, so that the browser runtime (browser.ts) reads models as the build does.
// The model must hold everything it shows: no buffer or image at an address of its own (the page would load it from
// elsewhere), no extension that needs a decoder of its own (Draco, meshopt, KTX2), within its budget of size, triangles
// and texture size. The names of its nodes are what the labels of a figure name (node); the build checks that each exists.

/** The budget of a model file, in bytes: with the 3D library a learner loads about 3.3 MB, about 5 s on a slow mobile network. */
export const MODEL_BYTES = 3_000_000;
/** The size of a model file from which the build warns. */
export const MODEL_WARNING = 1_500_000;
/** The most triangles a model may draw: smooth on a school tablet. */
export const MODEL_TRIANGLES = 150_000;
/** The longest edge of a texture, in pixels: 2048² RGBA takes 16 MB of a tablet's graphics memory. */
export const MODEL_TEXTURE = 2048;

/**
 * The extensions a model may require: those the loader of the 3D library reads without a decoder of its own. Any
 * other one it requires fails the build (an optional one the library ignores).
 */
export const REQUIRED_EXTENSIONS: ReadonlySet<string> = new Set([
  "KHR_materials_emissive_strength",
  "KHR_materials_unlit",
  "KHR_mesh_quantization",
  "KHR_texture_transform",
]);

/** What the build knows of a model. */
export interface ModelInfo {
  /** The size of the file, in bytes. */
  bytes: number;
  /** The triangles it draws, each use of a mesh counted. */
  triangles: number;
  /** The names of its nodes, in the order of the file; a node without a name is left out. */
  nodes: string[];
  /** The longest edge of its largest texture, in pixels; 0 without textures. */
  texture: number;
  /** What is wrong with it: no GLB, an address of its own, an extension, beyond its budget. */
  problems: string[];
  /** What is large but allowed. */
  warnings: string[];
}

interface Accessor {
  count?: number;
}
interface Primitive {
  attributes?: Record<string, number>;
  indices?: number;
  mode?: number;
}
interface Gltf {
  asset?: { version?: string };
  scene?: number;
  scenes?: { nodes?: number[] }[];
  nodes?: { name?: string; mesh?: number; children?: number[] }[];
  meshes?: { primitives?: Primitive[] }[];
  accessors?: Accessor[];
  buffers?: { uri?: string; byteLength?: number }[];
  bufferViews?: { buffer?: number; byteOffset?: number; byteLength?: number }[];
  images?: { uri?: string; bufferView?: number; mimeType?: string }[];
  extensionsRequired?: string[];
}

const MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a; // "JSON"
const BIN_CHUNK = 0x004e4942; // "BIN\0"

const mb = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/** The parts of a GLB file: its JSON and its binary chunk; or what is wrong. */
function chunks(bytes: Uint8Array): { json: Gltf; bin: Uint8Array } | string {
  if (bytes.length < 20) return "is no GLB file (too short); export the model as binary glTF 2.0 (.glb)";
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== MAGIC) return "is no GLB file; export the model as binary glTF 2.0 (.glb)";
  if (view.getUint32(4, true) !== 2) return `is glTF ${view.getUint32(4, true)}; export it as glTF 2.0`;
  let offset = 12;
  let json: Gltf | undefined;
  let bin: Uint8Array = new Uint8Array(0);
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset, true);
    const type = view.getUint32(offset + 4, true);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === JSON_CHUNK) {
      try {
        json = JSON.parse(new TextDecoder().decode(data)) as Gltf;
      } catch {
        return "has a JSON chunk that is no JSON; export the model again";
      }
    } else if (type === BIN_CHUNK) bin = data;
    offset += 8 + length;
  }
  return json === undefined ? "has no JSON chunk; export the model again as .glb" : { json, bin };
}

/** The triangles a primitive draws. */
function trianglesOf(primitive: Primitive, accessors: readonly Accessor[]): number {
  const mode = primitive.mode ?? 4;
  const count =
    primitive.indices === undefined
      ? (accessors[primitive.attributes?.["POSITION"] ?? -1]?.count ?? 0)
      : (accessors[primitive.indices]?.count ?? 0);
  if (mode === 4) return Math.floor(count / 3);
  if (mode === 5 || mode === 6) return Math.max(0, count - 2);
  return 0;
}

/** The width and height of a PNG or JPEG image; undefined for another kind. */
export function imageSize(data: Uint8Array): { width: number; height: number } | undefined {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  // PNG: the signature, then the IHDR chunk with width and height
  if (data.length >= 24 && view.getUint32(0) === 0x89504e47) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  // JPEG: the frame header of a start-of-frame segment (SOF0 to SOF15, without DHT, JPG and DAC)
  if (data.length >= 4 && view.getUint16(0) === 0xffd8) {
    let at = 2;
    while (at + 9 < data.length) {
      if (data[at] !== 0xff) return undefined;
      const marker = data[at + 1] ?? 0;
      const length = view.getUint16(at + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: view.getUint16(at + 5), width: view.getUint16(at + 7) };
      }
      at += 2 + length;
    }
  }
  return undefined;
}

/** What the build knows of the GLB file `bytes`, and what is wrong with it. */
export function inspectModel(bytes: Uint8Array): ModelInfo {
  const info: ModelInfo = { bytes: bytes.length, triangles: 0, nodes: [], texture: 0, problems: [], warnings: [] };
  const read = chunks(bytes);
  if (typeof read === "string") {
    info.problems.push(read);
    return info;
  }
  const { json, bin } = read;
  if (!json.asset?.version?.startsWith("2.")) info.problems.push("is no glTF 2.0 model; export it as glTF 2.0 (.glb)");
  // everything in the file: the page loads nothing from elsewhere
  (json.buffers ?? []).forEach((buffer, index) => {
    if (buffer.uri !== undefined) {
      info.problems.push(
        `buffer ${index} is at an address of its own (${buffer.uri.slice(0, 40)}); export the model as one .glb file with everything embedded`,
      );
    }
  });
  (json.images ?? []).forEach((image, index) => {
    if (image.uri !== undefined) {
      info.problems.push(
        `texture ${index} is at an address of its own (${image.uri.slice(0, 40)}); export the model as one .glb file with its textures embedded`,
      );
    }
  });
  for (const extension of json.extensionsRequired ?? []) {
    if (!REQUIRED_EXTENSIONS.has(extension)) {
      info.problems.push(
        `requires the extension ${extension}, which needs a decoder of its own; export the model without it (no Draco, meshopt or KTX2 compression)`,
      );
    }
  }
  // the triangles of every node of the scene, a mesh counted at each of its uses
  const nodes = json.nodes ?? [];
  const meshes = json.meshes ?? [];
  const accessors = json.accessors ?? [];
  const scene = json.scenes?.[json.scene ?? 0];
  const visit = (index: number, depth: number) => {
    const node = nodes[index];
    if (node === undefined || depth > 64) return;
    if (node.mesh !== undefined) {
      for (const primitive of meshes[node.mesh]?.primitives ?? []) info.triangles += trianglesOf(primitive, accessors);
    }
    for (const child of node.children ?? []) visit(child, depth + 1);
  };
  for (const root of scene?.nodes ?? nodes.map((_node, index) => index)) visit(root, 0);
  info.nodes = nodes.flatMap((node) => (node.name === undefined || node.name === "" ? [] : [node.name]));
  // the textures, from their headers
  for (const image of json.images ?? []) {
    const view = image.bufferView === undefined ? undefined : json.bufferViews?.[image.bufferView];
    if (view === undefined) continue;
    const start = view.byteOffset ?? 0;
    const size = imageSize(bin.subarray(start, start + (view.byteLength ?? 0)));
    if (size !== undefined) info.texture = Math.max(info.texture, size.width, size.height);
  }
  if (info.bytes > MODEL_BYTES) {
    info.problems.push(
      `is ${mb(info.bytes)}, more than its budget of ${mb(MODEL_BYTES)}; simplify the mesh or shrink its textures`,
    );
  } else if (info.bytes > MODEL_WARNING) {
    info.warnings.push(
      `is ${mb(info.bytes)}, which a learner loads on a phone too; more than ${mb(MODEL_WARNING)} is a lot`,
    );
  }
  if (info.triangles > MODEL_TRIANGLES) {
    info.problems.push(
      `draws ${info.triangles} triangles, more than ${MODEL_TRIANGLES}; simplify the mesh (decimate) so that it runs on a school tablet`,
    );
  }
  if (info.texture > MODEL_TEXTURE) {
    info.problems.push(
      `has a texture ${info.texture} pixels long, more than ${MODEL_TEXTURE}; shrink its textures to at most ${MODEL_TEXTURE} pixels`,
    );
  }
  return info;
}
