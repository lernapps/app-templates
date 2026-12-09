// The offer to load the 3D model of a labelled figure (dec-labelled-figure-3d), the module each page with such a figure
// loads (@lernapps/app-templates/explainer/model-3d). Small and without the library: it shows the button "3D-Modell
// laden" with the size the click loads, and only the click imports the viewer (viewer.ts) with three.js, from the app's
// own origin. Until then, and without JavaScript or WebGL, the figure is its image with its markers and legend.
//
//   startModels(document);
import { localeOf } from "../../shared/languages.ts";
import { fillIn, modelTexts } from "./texts.ts";

/** A size in bytes as a learner reads it: 350 kB, 1,4 MB. */
export function sizeText(bytes: number, lang: string): string {
  const format = (value: number, digits: number) =>
    new Intl.NumberFormat(localeOf(lang), { maximumFractionDigits: digits }).format(value);
  return bytes < 1_000_000 ? `${format(bytes / 1000, 0)} kB` : `${format(bytes / 1_000_000, 1)} MB`;
}

/** Whether the browser can draw 3D (WebGL). */
function canDraw(doc: Document): boolean {
  try {
    const canvas = doc.createElement("canvas");
    return canvas.getContext("webgl2") !== null || canvas.getContext("webgl") !== null;
  } catch {
    return false;
  }
}

/** A note under the figure's image, in place of the model: why it does not show. */
function note(figure: HTMLElement, text: string): void {
  const doc = figure.ownerDocument;
  const paragraph = doc.createElement("p");
  paragraph.className = "block-model-note";
  paragraph.textContent = text;
  figure.querySelector(".block-labelled-image")?.after(paragraph);
}

/** Offers the model of one figure: its button with the size, and on the click the viewer. */
function offer(figure: HTMLElement, lang: string): void {
  const offer = figure.querySelector<HTMLElement>(".block-model-offer");
  const button = offer?.querySelector<HTMLButtonElement>(".block-model-load");
  if (offer === null || offer === undefined || button === null || button === undefined) return;
  if (figure.dataset["modelState"] !== undefined) return;
  const texts = modelTexts(lang);
  const model = Number(figure.dataset["modelBytes"]);
  const library = Number(figure.dataset["libraryBytes"]);
  // the size the click loads: the model, and the library once the build has measured it
  if (Number.isFinite(model)) {
    const size = sizeText(model + (Number.isFinite(library) ? library : 0), lang);
    const small = figure.ownerDocument.createElement("small");
    small.textContent = ` (${fillIn(texts.modelSize, { size })})`;
    button.append(small);
  }
  figure.dataset["modelState"] = "offered";
  offer.hidden = false;
  button.addEventListener("click", () => {
    if (!canDraw(figure.ownerDocument)) {
      figure.dataset["modelState"] = "no-webgl";
      offer.remove();
      note(figure, texts.modelNoWebgl);
      return;
    }
    figure.dataset["modelState"] = "loading";
    button.disabled = true;
    button.textContent = texts.modelLoading;
    import("./viewer.ts")
      .then(({ showModel }) => showModel(figure, texts))
      .catch(() => {
        figure.dataset["modelState"] = "failed";
        offer.remove();
        note(figure, texts.modelFailed);
      });
  });
}

/** Offers the 3D model of every labelled figure of the page that has one. */
export function startModels(doc: Document): void {
  const lang = doc.documentElement.lang || "de";
  for (const figure of doc.querySelectorAll<HTMLElement>("figure[data-model]")) offer(figure, lang);
}
