// Browser-safe image metadata helpers (media type and whether an SVG string lacks intrinsic width/height).
const TYPES: Readonly<Record<string, string>> = {
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

/** The media type of a bundled image, by its file name. */
export const imageType = (name: string): string =>
  TYPES[name.slice(name.lastIndexOf(".") + 1)] ?? "application/octet-stream";

/**
 * Whether the SVG markup `svg` has no size of its own: its root has neither a width nor a height (only a viewBox, or
 * percentages). In a box as wide as its content, as the image of a labelled figure is, the browser draws such an image
 * with zero width.
 */
export function isSizelessSvgText(svg: string): boolean {
  const root = /<svg\b[^>]*>/i.exec(svg)?.[0] ?? "";
  return !/\s(?:width|height)\s*=\s*["']?\s*\d*\.?\d+\s*(?:px|pt|pc|mm|cm|in|em|ex|rem)?\s*["'\s/>]/i.test(root);
}
