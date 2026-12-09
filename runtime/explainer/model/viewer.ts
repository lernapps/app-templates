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
import { placeMarkers } from "./anchors.ts";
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

/** The symbols of the buttons under the model, drawn in the colour of the text. */
const icon = (paths: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICONS = {
  left: icon(`<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>`),
  right: icon(`<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>`),
  up: icon(`<path d="M6 15l6-6 6 6"/>`),
  down: icon(`<path d="M6 9l6 6 6-6"/>`),
  zoomIn: icon(`<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6M11 8v6"/>`),
  zoomOut: icon(`<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6"/>`),
  reset: icon(`<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>`),
};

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

/** How many points of a part's surface the viewer looks at to place its marker. */
const SAMPLES = 160;
/** How far apart two markers keep in the first view, in pixels: about one and a half markers. */
const APART = 40;

/** Points of the surface of a part, at most about SAMPLES, in the model's space. */
function surfaceOf(node: Object3D): Vector3[] {
  const meshes = meshesOf(node);
  const total = meshes.reduce((sum, mesh) => sum + (mesh.geometry.getAttribute("position")?.count ?? 0), 0);
  const step = Math.max(1, Math.floor(total / SAMPLES));
  return meshes.flatMap((mesh) => {
    const positions = mesh.geometry.getAttribute("position");
    if (positions === undefined) return [];
    const points: Vector3[] = [];
    for (let index = 0; index < positions.count; index += step) {
      points.push(new Vector3().fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld));
    }
    return points;
  });
}

/**
 * Where the markers sit on the model (anchors.ts): a label's `at` fixes its marker on that node; any other marker sits
 * on a point of its part that the first view shows, near the part's middle, apart from the other markers.
 */
function anchorsOf(
  labels: readonly { node: Object3D; at: Object3D | undefined }[],
  camera: Camera,
  solid: readonly Mesh[],
  width: number,
  height: number,
): Vector3[] {
  const ray = new Raycaster();
  const screen = (point: Vector3) => {
    const at = point.clone().project(camera);
    return { x: ((at.x + 1) / 2) * width, y: ((1 - at.y) / 2) * height };
  };
  const seen = (point: Vector3, own: readonly Mesh[]) => {
    const way = point.clone().sub(camera.position);
    const length = way.length();
    ray.set(camera.position, way.normalize());
    const hit = ray.intersectObjects([...solid], false)[0];
    return hit === undefined || own.includes(hit.object as Mesh) || hit.distance >= length * 0.98;
  };
  const candidates = labels.map(({ node, at }) => {
    if (at !== undefined) return { fixed: at.getWorldPosition(new Vector3()) };
    const points = surfaceOf(node);
    const own = meshesOf(node);
    return {
      points,
      middle: new Box3().setFromObject(node).getCenter(new Vector3()),
      own,
      shell: own.length > 0 && own.every(seeThrough),
    };
  });
  const chosen = placeMarkers(
    candidates.map((part) =>
      "fixed" in part
        ? { fixed: screen(part.fixed) }
        : {
            points: part.points.map((point) => ({ ...screen(point), visible: seen(point, part.own) })),
            middle: screen(part.middle),
            shell: part.shell,
          },
    ),
    APART,
  );
  return candidates.map((part, index) => {
    if ("fixed" in part) return part.fixed;
    const at = chosen[index];
    return at === undefined ? part.middle : (part.points[at] ?? part.middle);
  });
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
  // at most 70 % of the window high: as wide as that height allows, the legend beside it where there is room
  const view3d = stage.closest<HTMLElement>(".block-model-view") ?? stage;
  view3d.style.width = `min(100%, calc(70dvh * ${ratio.toFixed(4)}))`;
  stage.classList.add("block-model-live");
  image.hidden = true;
  figure.querySelector(".block-model-offer")?.remove();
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
  // where each marker is on the poster, for the drawing
  const poster = new Map(markers.map((marker) => [marker, { left: marker.style.left, top: marker.style.top }]));
  camera.aspect = ratio;
  camera.updateProjectionMatrix();
  const solidMeshes = () =>
    [...gltf.scene.children]
      .flatMap((child) => meshesOf(child))
      .filter((mesh) => {
        let shown = true;
        mesh.traverseAncestors((parent) => (shown &&= parent.visible));
        return shown && mesh.visible && !seeThrough(mesh);
      });
  const labelled = markers.flatMap((marker) => {
    const node = parts.get(marker.dataset["node"] ?? "");
    const at = marker.dataset["at"] === undefined ? undefined : gltf.scene.getObjectByName(marker.dataset["at"]);
    return node === undefined ? [] : [{ marker, node, at }];
  });
  const width = stage.clientWidth || 600;
  const points = anchorsOf(labelled, camera, solidMeshes(), width, width / ratio);
  const anchors = new Map(labelled.map(({ marker }, index) => [marker, points[index]]));

  // drawn only when something changed, in the next frame
  let frame = 0;
  const draw = () => {
    frame = 0;
    if (canvas.hidden) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    place();
    renderer.render(scene, camera);
    const solid = solidMeshes();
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
    line.prepend(eye);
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

  // the buttons under the model, for those who neither drag nor use keys: in one line, symbols named for the screen
  // reader and as a tooltip; the switch to the drawing first, the reset last
  const bar = doc.createElement("div");
  bar.className = "block-model-bar block-model-controls";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", texts.modelControls);
  const button = (icon: string, name: string, action: () => void, kind?: string) => {
    const element = doc.createElement("button");
    element.type = "button";
    element.innerHTML = icon;
    element.setAttribute("aria-label", name);
    element.title = name;
    if (kind !== undefined) element.dataset["action"] = kind;
    element.addEventListener("click", action);
    return element;
  };
  const moves = [
    button(ICONS.left, texts.modelLeft, () => turn(-STEP, 0)),
    button(ICONS.right, texts.modelRight, () => turn(STEP, 0)),
    button(ICONS.up, texts.modelUp, () => turn(0, STEP)),
    button(ICONS.down, texts.modelDown, () => turn(0, -STEP)),
    button(ICONS.zoomIn, texts.modelZoomIn, () => zoom(1 / ZOOM)),
    button(ICONS.zoomOut, texts.modelZoomOut, () => zoom(ZOOM)),
    button(ICONS.reset, texts.modelReset, reset, "reset"),
  ];
  const hint = doc.createElement("span");
  hint.className = "block-model-keys";
  hint.textContent = texts.modelKeys;
  // back to the drawing and to the model again, without loading it again: the view and the hidden parts stay
  const toggle = button("2D", texts.modelShowDrawing, () => undefined, "toggle");
  bar.append(toggle, ...moves, hint);
  const showDrawing = (drawing: boolean) => {
    canvas.hidden = drawing;
    image.hidden = !drawing;
    stage.classList.toggle("block-model-drawing", drawing);
    for (const element of [...moves, hint]) element.hidden = drawing;
    for (const entry of eyes) entry.eye.hidden = drawing;
    for (const marker of markers) {
      if (drawing) {
        const at = poster.get(marker);
        marker.style.left = at?.left ?? "";
        marker.style.top = at?.top ?? "";
        marker.classList.remove("block-marker-off", "block-marker-hidden", "block-marker-lit");
      }
    }
    const name = drawing ? texts.modelShowModel : texts.modelShowDrawing;
    toggle.textContent = drawing ? "3D" : "2D";
    toggle.setAttribute("aria-label", name);
    toggle.title = name;
    figure.dataset["modelState"] = drawing ? "drawing" : "live";
    if (!drawing) draw();
    announce(drawing ? texts.modelDrawingShown : texts.modelModelShown);
  };
  toggle.addEventListener("click", () => showDrawing(!canvas.hidden));
  stage.after(bar);

  draw();
  figure.dataset["modelState"] = "live";
  canvas.focus({ preventScroll: true });
  announce(texts.modelLoaded);
}
