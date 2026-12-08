// Bundles a validated explainer Site + its FileSource into one self-contained HTML document.
// Used both for sandboxed iframe playback (srcdoc) and for offline single-HTML download.
import type { Site } from "./content.ts";
import { renderSite, type RenderedPage } from "./render.ts";
import { imageType, isSizelessSvgText } from "../shared/blocks/image-meta.ts";
import type { FileSource } from "../shared/files.ts";
import { escape } from "../shared/html.ts";
import type { SingleHtmlAssets } from "./single-assets.ts";

export interface SingleHtmlOptions {
  /** Include a strict Content-Security-Policy meta tag blocking all network requests (default: true). */
  csp?: boolean;
  /** Override CSS or client JS assets (for tests or custom shells). */
  assets?: Partial<SingleHtmlAssets>;
}

interface BundledPage {
  title: string;
  lang: string;
  body: string;
}

const textDecoder = new TextDecoder("utf-8");

/** Encodes raw bytes to base64 in both browser and Node without relying on Node Buffer. */
export function toBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function dataUrlFor(asset: string, bytes: Uint8Array): string {
  const mime = asset.endsWith(".mp3") ? "audio/mpeg" : imageType(asset);
  return `data:${mime};base64,${toBase64(bytes)}`;
}

/** Extracts the plain text of `<title>…</title>` from the rendered page head. */
function titleFromHead(head: string, fallback: string): string {
  const match = /<title>([\s\S]*?)<\/title>/i.exec(head);
  if (!match?.[1]) return fallback;
  return match[1]
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Escapes `</script` and `<!--` safely for inline script tags. */
function safeInlineScript(source: string): string {
  return source.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
}

/** Escapes JSON for embedding inside `<script type="application/json">`. */
function safeInlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/** Renders all pages of `site` and packs them with CSS, JS and media into one standalone HTML file. */
export function renderSingleHtml(
  site: Site,
  files: FileSource,
  defaultAssets: SingleHtmlAssets,
  options: SingleHtmlOptions = {},
): string {
  const css = options.assets?.css ?? defaultAssets.css;
  const clientJs = options.assets?.clientJs ?? defaultAssets.clientJs;
  const csp = options.csp ?? true;

  const assetUrls = new Map<string, string>();
  const sizelessSvgs = new Set<string>();

  for (const image of site.images.keys()) {
    const filePath = `src/${image}`;
    if (!files.exists(filePath)) continue;
    const bytes = files.readBytes(filePath);
    assetUrls.set(image, dataUrlFor(image, bytes));
    if (image.endsWith(".svg") && isSizelessSvgText(textDecoder.decode(bytes))) {
      sizelessSvgs.add(image);
    }
  }
  for (const audio of site.audio.keys()) {
    const filePath = `src/${audio}`;
    if (!files.exists(filePath)) continue;
    assetUrls.set(audio, dataUrlFor(audio, files.readBytes(filePath)));
  }

  const rendered: RenderedPage[] = renderSite(site, new Map(), new Map(), undefined, {
    assetUrl: (asset) => assetUrls.get(asset),
    isSizelessSvg: (image) => sizelessSvgs.has(image),
    // no viewer comes with the bundle: a figure with a 3D model shows its image (dec-labelled-figure-3d)
    models: false,
  });

  const pages: Record<string, BundledPage> = {};
  const fallbackTitle = typeof site.app.title === "string" ? site.app.title : (site.app.title["de"] ?? "Lern-App");
  for (const page of rendered) {
    pages[page.route.path] = {
      title: titleFromHead(page.head, fallbackTitle),
      lang: page.route.lang,
      body: page.body,
    };
  }

  const startPage = pages[""] ?? Object.values(pages)[0];
  const initialLang = startPage?.lang ?? site.app.languages[0] ?? "de";
  const initialTitle = startPage?.title ?? fallbackTitle;
  const initialBody = startPage?.body ?? "";

  const cspMeta = csp
    ? `\n  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; connect-src 'none';">`
    : "";

  return `<!DOCTYPE html>
<html lang="${escape(initialLang)}" data-single-html="true">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">${cspMeta}
  <title>${escape(initialTitle)}</title>
  <style>${css.replace(/<\/style/gi, "<\\/style")}</style>
</head>
<body>
  <div id="explainer-single-root">${initialBody}</div>
  <script type="application/json" id="explainer-single-pages">${safeInlineJson(pages)}</script>
  <script>${safeInlineScript(clientJs)}</script>
</body>
</html>
`;
}
