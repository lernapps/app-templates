// The 3D model of a labelled figure, shown in place of its image after the learner's click (dec-labelled-figure-3d):
// three.js draws the model of the app's own origin, only when something changes, never moving by itself. The learner
// turns it by dragging (mouse, finger, pen), zooms with the wheel or two fingers, and with the keyboard on the model:
// arrows turn it, + and − zoom, Home or 0 resets; buttons under it do the same. The markers of the figure stay on the
// parts their labels name (node), pale where another part hides them. In the legend an eye shows and hides each part;
// pointing at a line lights its part up. "Zurücksetzen" brings back the first view and every part.
import {
  Box3,
  type Camera,
  Color,
  DirectionalLight,
  HemisphereLight,
  type Material,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { announce } from "@lernapps/tooling/a11y";
import { fillIn, type ModelTexts } from "./texts.ts";

/** How far a key or button turns the model: 15°. */
const STEP = Math.PI / 12;
/** How much a key or button zooms. */
const ZOOM = 1.15;
/** How far the model tilts at most: not quite to the poles, where turning would flip it. */
const TILT = 1.4;

/** An eye, struck through when its part is hidden (the line shows with aria-pressed="false"). */
const EYE =
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
  `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="block-model-slash" d="M3 3l18 18"/></svg>`;

/** A view of the model: turned (yaw), tilted (pitch) and at a distance from its centre. */
interface View {
  yaw: number;
  pitch: number;
  distance: number;
}

/** The meshes below `node`, itself included. */
function meshesOf(node: Object3D): Mesh[] {
  const found: Mesh[] = [];
  node.traverse((child) => {
    if (child instanceof Mesh) found.push(child);
  });
  return found;
}

/** Whether a mesh lets the eye through: a glass shell (a membrane) hides no marker. */
const seeThrough = (mesh: Mesh): boolean =>
  (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).every(
    (material: Material) => material.transparent && material.opacity < 0.9,
  );

/**
 * The point of a part where its marker sits: of the points of its surface, the one that the first view shows nearest to
 * where the marker is on the image (`x`, `y` in percent), a near one before a far one. So the marker of a shell (a
 * membrane) sits on its edge as on the image, and that of a part in several pieces on the piece the image marks.
 */
function anchorOf(node: Object3D, camera: Camera, x: number, y: number, radius: number): Vector3 {
  let best: Vector3 | undefined;
  let score = Infinity;
  const point = new Vector3();
  for (const mesh of meshesOf(node)) {
    const positions = mesh.geometry.getAttribute("position");
    if (positions === undefined) continue;
    const step = Math.max(1, Math.floor(positions.count / 4000));
    for (let index = 0; index < positions.count; index += step) {
      point.fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld);
      const depth = point.distanceTo(camera.position) / radius;
      const at = point.clone().project(camera);
      const apart = Math.hypot(((at.x + 1) / 2) * 100 - x, ((1 - at.y) / 2) * 100 - y);
      if (apart + depth * 4 < score) {
        score = apart + depth * 4;
        best = point.clone();
      }
    }
  }
  return best ?? new Box3().setFromObject(node).getCenter(new Vector3());
}

/** Shows the model of `figure` in place of its image; resolves once it is drawn. */
export async function showModel(figure: HTMLElement, texts: ModelTexts): Promise<void> {
  const doc = figure.ownerDocument;
  const stage = figure.querySelector<HTMLElement>(".block-labelled-image");
  const image = stage?.querySelector("img");
  const address = figure.dataset["model"];
  if (stage === null || stage === undefined || image === null || image === undefined || address === undefined) return;
  const gltf = await new GLTFLoader().loadAsync(address);
  const scene = new Scene();
  scene.add(gltf.scene);
  scene.add(new HemisphereLight(0xffffff, 0x8899aa, 1.2));
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 4, 5);
  scene.add(sun);
  scene.updateMatrixWorld(true);

  // the parts the labels name, each with materials of its own, so that lighting one up lights nothing else
  const parts = new Map<string, Object3D>();
  for (const marker of stage.querySelectorAll<HTMLElement>(".block-marker[data-node]")) {
    const name = marker.dataset["node"] ?? "";
    const node = gltf.scene.getObjectByName(name);
    if (node === undefined) continue;
    for (const mesh of meshesOf(node)) {
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((material) => material.clone())
        : mesh.material.clone();
    }
    parts.set(name, node);
  }

  // the canvas in place of the image, as large as the image was
  const ratio = image.naturalWidth > 0 && image.naturalHeight > 0 ? image.naturalWidth / image.naturalHeight : 4 / 3;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.className = "block-model-canvas";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", fillIn(texts.modelName, { name: image.alt }));
  stage.style.aspectRatio = String(ratio);
  stage.classList.add("block-model-live");
  image.hidden = true;
  stage.querySelector(".block-model-load")?.remove();
  stage.prepend(canvas);

  // the first view: from the front, the whole model in sight
  const box = new Box3().setFromObject(gltf.scene);
  const bounds = box.getBoundingSphere(new Sphere());
  const size = box.getSize(new Vector3());
  const camera = new PerspectiveCamera(40, ratio, bounds.radius / 100, bounds.radius * 20);
  // the distance at which the model's box fills the image, its height or its width, whichever is first
  const slope = Math.tan(((camera.fov / 2) * Math.PI) / 180);
  const fit = Math.max(size.y / 2 / slope, size.x / 2 / (slope * ratio)) + size.z / 2;
  const home: View = { yaw: 0, pitch: 0.2, distance: fit * 1.05 };
  let view: View = { ...home };
  const place = () => {
    const { yaw, pitch, distance } = view;
    camera.position.set(
      bounds.center.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      bounds.center.y + Math.sin(pitch) * distance,
      bounds.center.z + Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(bounds.center);
    camera.updateMatrixWorld();
  };
  place();
  const ray = new Raycaster();
  const markers = [...stage.querySelectorAll<HTMLElement>(".block-marker[data-node]")];
  camera.aspect = ratio;
  camera.updateProjectionMatrix();
  const anchors = new Map(
    markers.map((marker) => {
      const node = parts.get(marker.dataset["node"] ?? "");
      const x = Number.parseFloat(marker.style.left) || 50;
      const y = Number.parseFloat(marker.style.top) || 50;
      return [marker, node === undefined ? undefined : anchorOf(node, camera, x, y, bounds.radius)] as const;
    }),
  );

  // drawn only when something changed, in the next frame
  let frame = 0;
  const draw = () => {
    frame = 0;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    place();
    renderer.render(scene, camera);
    const solid = [...gltf.scene.children]
      .flatMap((child) => meshesOf(child))
      .filter((mesh) => {
        let shown = true;
        mesh.traverseAncestors((parent) => (shown &&= parent.visible));
        return shown && mesh.visible && !seeThrough(mesh);
      });
    for (const marker of markers) {
      const node = parts.get(marker.dataset["node"] ?? "");
      const anchor = anchors.get(marker);
      if (node === undefined || anchor === undefined) continue;
      marker.classList.toggle("block-marker-off", !node.visible);
      const at = anchor.clone().project(camera);
      marker.style.left = `${((at.x + 1) / 2) * 100}%`;
      marker.style.top = `${((1 - at.y) / 2) * 100}%`;
      // pale behind another part: the first part the eye meets on the way to the marker is another one
      const way = anchor.clone().sub(camera.position);
      const length = way.length();
      ray.set(camera.position, way.normalize());
      const hit = ray.intersectObjects(solid, false)[0];
      const own = hit !== undefined && meshesOf(node).includes(hit.object as Mesh);
      marker.classList.toggle("block-marker-hidden", hit !== undefined && !own && hit.distance < length * 0.98);
    }
    figure.dataset["view"] = `${view.yaw.toFixed(2)},${view.pitch.toFixed(2)},${(view.distance / fit).toFixed(2)}`;
  };
  const redraw = () => {
    if (frame === 0) frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(redraw).observe(stage);

  const turn = (yaw: number, pitch: number) => {
    view = { ...view, yaw: view.yaw + yaw, pitch: Math.max(-TILT, Math.min(TILT, view.pitch + pitch)) };
    redraw();
  };
  const zoom = (factor: number) => {
    view = { ...view, distance: Math.max(fit * 0.35, Math.min(fit * 3, view.distance * factor)) };
    redraw();
  };

  // the legend: an eye per part to show and hide it; pointing at a line lights its part up
  const eyes: { node: Object3D; eye: HTMLButtonElement; line: HTMLElement; text: string }[] = [];
  const glow = (node: Object3D, on: boolean, marker: HTMLElement | undefined) => {
    for (const mesh of meshesOf(node)) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if ("emissive" in material && material.emissive instanceof Color) material.emissive.setHex(on ? 0x33415c : 0);
      }
    }
    marker?.classList.toggle("block-marker-lit", on);
    redraw();
  };
  const showPart = (entry: (typeof eyes)[number], shown: boolean) => {
    entry.node.visible = shown;
    entry.eye.setAttribute("aria-pressed", String(shown));
    entry.eye.title = fillIn(shown ? texts.modelHide : texts.modelShowAgain, { part: entry.text });
    entry.line.classList.toggle("block-legend-off", !shown);
  };
  for (const line of figure.querySelectorAll<HTMLElement>(".block-legend li[data-node]")) {
    const name = line.dataset["node"] ?? "";
    const node = parts.get(name);
    if (node === undefined) continue;
    const text = (line.lastChild?.textContent ?? line.textContent ?? "").trim();
    const eye = doc.createElement("button");
    eye.type = "button";
    eye.className = "block-model-eye";
    eye.setAttribute("aria-label", fillIn(texts.modelShow, { part: text }));
    eye.innerHTML = EYE;
    line.append(eye);
    const entry = { node, eye, line, text };
    eyes.push(entry);
    showPart(entry, true);
    const marker = markers.find((one) => one.dataset["node"] === name);
    eye.addEventListener("click", () => {
      showPart(entry, !node.visible);
      redraw();
      announce(fillIn(node.visible ? texts.modelShown : texts.modelHidden, { part: text }));
    });
    line.addEventListener("pointerenter", () => glow(node, true, marker));
    line.addEventListener("pointerleave", () => glow(node, false, marker));
    eye.addEventListener("focus", () => glow(node, true, marker));
    eye.addEventListener("blur", () => glow(node, false, marker));
  }
  // back to the start: the first view, and every part shown again
  const reset = () => {
    view = { ...home };
    for (const entry of eyes) showPart(entry, true);
    redraw();
    announce(texts.modelResetDone);
  };

  // dragging turns, two fingers or the wheel zoom
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  canvas.addEventListener("pointermove", (event) => {
    const last = pointers.get(event.pointerId);
    if (last === undefined) return;
    if (pointers.size === 1) turn(-(event.clientX - last.x) * 0.01, (event.clientY - last.y) * 0.01);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const apart = Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
      if (pinch > 0 && apart > 0) zoom(pinch / apart);
      pinch = apart;
    }
  });
  const release = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    pinch = 0;
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      zoom(event.deltaY > 0 ? ZOOM : 1 / ZOOM);
    },
    { passive: false },
  );
  const keys: Readonly<Record<string, () => void>> = {
    ArrowLeft: () => turn(-STEP, 0),
    ArrowRight: () => turn(STEP, 0),
    ArrowUp: () => turn(0, STEP),
    ArrowDown: () => turn(0, -STEP),
    "+": () => zoom(1 / ZOOM),
    "=": () => zoom(1 / ZOOM),
    "-": () => zoom(ZOOM),
    Home: reset,
    "0": reset,
  };
  canvas.addEventListener("keydown", (event) => {
    const action = keys[event.key];
    if (action === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    action();
  });

  // the buttons under the model, for those who neither drag nor use keys
  const bar = doc.createElement("div");
  bar.className = "block-model-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", texts.modelControls);
  const buttons: [string, string, () => void, boolean][] = [
    ["⟲", texts.modelLeft, () => turn(-STEP, 0), true],
    ["⟳", texts.modelRight, () => turn(STEP, 0), true],
    ["↑", texts.modelUp, () => turn(0, STEP), true],
    ["↓", texts.modelDown, () => turn(0, -STEP), true],
    ["+", texts.modelZoomIn, () => zoom(1 / ZOOM), true],
    ["−", texts.modelZoomOut, () => zoom(ZOOM), true],
    [texts.modelReset, texts.modelReset, reset, false],
  ];
  for (const [shown, name, action, symbol] of buttons) {
    const button = doc.createElement("button");
    button.type = "button";
    button.textContent = shown;
    if (symbol) {
      button.setAttribute("aria-label", name);
      button.title = name;
    } else button.dataset["action"] = "reset";
    button.addEventListener("click", action);
    bar.append(button);
  }
  const hint = doc.createElement("span");
  hint.className = "block-model-keys";
  hint.textContent = texts.modelKeys;
  bar.append(hint);
  stage.after(bar);

  draw();
  figure.dataset["modelState"] = "live";
  canvas.focus({ preventScroll: true });
  announce(texts.modelLoaded);
}
