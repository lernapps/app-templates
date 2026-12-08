// Writes the sample 3D model of an animal cell (test/fixtures/explainer-biology/src/models/zelle.glb): a binary glTF
// 2.0 file built from the basic shapes of three.js, one named node per part, so that the fixture and the tests need no
// model of someone else (own work, CC0-1.0). Run it again after a change: `node scripts/cell-model.ts [file]`.
import { writeFileSync } from "node:fs";
import {
  BufferGeometry,
  CapsuleGeometry,
  Euler,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

interface Part {
  name: string;
  /** Linear RGB and alpha. */
  color: [number, number, number, number];
  geometry: BufferGeometry;
}

/** `geometry` moved, turned and scaled, without normals' scale problems (uniform scale or none). */
function placed(
  geometry: BufferGeometry,
  at: [number, number, number],
  turn: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
): BufferGeometry {
  const matrix = new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromEuler(new Euler(...turn)),
    new Vector3(...scale),
  );
  return geometry.applyMatrix4(matrix);
}

/** A seeded random number from 0 to 1, the same on every run. */
function random(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

const next = random(7);
const parts: Part[] = [
  {
    name: "Zellmembran",
    color: [0.82, 0.48, 0.2, 0.22],
    geometry: placed(new SphereGeometry(1, 40, 24), [0, 0, 0], [0, 0, 0], [1.7, 1.15, 1.3]),
  },
  {
    name: "Zellkern",
    color: [0.2, 0.13, 0.58, 1],
    geometry: mergeGeometries([
      placed(new SphereGeometry(0.5, 40, 28), [-0.2, 0.05, 0]),
      placed(new SphereGeometry(0.17, 24, 16), [-0.02, 0.18, 0.36]),
    ]),
  },
  {
    name: "Mitochondrium",
    color: [0.8, 0.23, 0.04, 1],
    geometry: mergeGeometries(
      [
        [0.95, 0.45, 0.2, 0.5],
        [0.9, -0.35, -0.35, -0.6],
        [-1, 0.45, -0.3, 0.9],
      ].map(([x, y, z, r]) =>
        placed(new CapsuleGeometry(0.11, 0.34, 8, 16), [x ?? 0, y ?? 0, z ?? 0], [r ?? 0, 0, 1.3]),
      ),
    ),
  },
  {
    name: "Golgi-Apparat",
    color: [0.03, 0.35, 0.16, 1],
    geometry: mergeGeometries(
      [0, 1, 2, 3].map((i) =>
        placed(
          new TorusGeometry(0.32 - i * 0.04, 0.035, 10, 32, Math.PI * 0.9),
          [0.55, -0.55 - i * 0.09, 0.45],
          [0.4, 0, Math.PI * 0.05],
        ),
      ),
    ),
  },
  {
    name: "Endoplasmatisches-Retikulum",
    color: [0.1, 0.33, 0.68, 1],
    geometry: mergeGeometries(
      [0, 1, 2].map((i) =>
        placed(
          new TorusGeometry(0.66 + i * 0.1, 0.03, 10, 48, Math.PI * 1.1),
          [-0.2, 0.05, 0],
          [1.2 + i * 0.25, 0.3 * i, 2.4],
        ),
      ),
    ),
  },
  {
    name: "Ribosomen",
    color: [0.26, 0.11, 0.03, 1],
    geometry: mergeGeometries(
      Array.from({ length: 60 }, () => {
        const a = next() * 6.28;
        const b = next() * 3.14;
        const d = 0.75 + next() * 0.6;
        return placed(new SphereGeometry(0.03, 8, 6), [
          Math.cos(a) * Math.sin(b) * d * 1.5,
          Math.cos(b) * d * 0.95,
          Math.sin(a) * Math.sin(b) * d * 1.1,
        ]);
      }),
    ),
  },
];

/** The model as a GLB file: one node with one mesh per part, positions, normals and indices in one buffer. */
export function cellModel(): Uint8Array {
  const chunks: Uint8Array[] = [];
  let length = 0;
  const views: { buffer: 0; byteOffset: number; byteLength: number; target: number }[] = [];
  const accessors: Record<string, unknown>[] = [];
  const add = (data: Float32Array | Uint16Array | Uint32Array, target: number) => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, target });
    chunks.push(bytes);
    length += bytes.length;
    const pad = (4 - (length % 4)) % 4;
    if (pad > 0) {
      chunks.push(new Uint8Array(pad));
      length += pad;
    }
    return views.length - 1;
  };
  const meshes = parts.map((part, index) => {
    const { geometry } = part;
    const position = geometry.getAttribute("position").array as Float32Array;
    const normal = geometry.getAttribute("normal").array as Float32Array;
    const count = position.length / 3;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < count; i++) {
      for (let axis = 0; axis < 3; axis++) {
        const value = position[i * 3 + axis] ?? 0;
        min[axis] = Math.min(min[axis] ?? 0, value);
        max[axis] = Math.max(max[axis] ?? 0, value);
      }
    }
    accessors.push({
      bufferView: add(new Float32Array(position), 34962),
      componentType: 5126,
      count,
      type: "VEC3",
      min,
      max,
    });
    accessors.push({ bufferView: add(new Float32Array(normal), 34962), componentType: 5126, count, type: "VEC3" });
    const indices = geometry.index === null ? undefined : Array.from(geometry.index.array);
    const attributes = { POSITION: accessors.length - 2, NORMAL: accessors.length - 1 };
    if (indices === undefined) return { name: part.name, primitives: [{ attributes, material: index }] };
    const wide = count > 65535;
    accessors.push({
      bufferView: add(wide ? Uint32Array.from(indices) : Uint16Array.from(indices), 34963),
      componentType: wide ? 5125 : 5123,
      count: indices.length,
      type: "SCALAR",
    });
    return { name: part.name, primitives: [{ attributes, indices: accessors.length - 1, material: index }] };
  });
  const json = {
    asset: { version: "2.0", generator: "lernapps app-templates scripts/cell-model.ts", copyright: "CC0-1.0" },
    scene: 0,
    scenes: [{ name: "Zelle", nodes: [...parts.map((_part, index) => index), parts.length] }],
    nodes: [
      ...parts.map((part, index) => ({ name: part.name, mesh: index })),
      // an empty on the membrane, where its marker sits (a label's at)
      { name: "Zellmembran-Punkt", translation: [1.2, -0.5, 0.727] },
    ],
    meshes,
    materials: parts.map((part) => ({
      name: part.name,
      pbrMetallicRoughness: { baseColorFactor: part.color, metallicFactor: 0, roughnessFactor: 0.6 },
      ...(part.color[3] < 1 ? { alphaMode: "BLEND", doubleSided: true } : {}),
    })),
    accessors,
    bufferViews: views,
    buffers: [{ byteLength: length }],
  };
  let text = new TextEncoder().encode(JSON.stringify(json));
  const jsonPad = (4 - (text.length % 4)) % 4;
  text = Uint8Array.from([...text, ...Array.from({ length: jsonPad }, () => 0x20)]);
  const total = 12 + 8 + text.length + 8 + length;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, text.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.set(text, 20);
  let at = 20 + text.length;
  view.setUint32(at, length, true);
  view.setUint32(at + 4, 0x004e4942, true);
  at += 8;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2] ?? "test/fixtures/explainer-biology/src/models/zelle.glb";
  const bytes = cellModel();
  writeFileSync(file, bytes);
  console.log(`${file}: ${(bytes.length / 1000).toFixed(0)} kB`);
}
