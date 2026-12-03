// Browser alias for runtime/shared/blocks/image.ts (avoids bundling node:fs; browser renderers pass isSizelessSvg
// via RenderOptions using isSizelessSvgText on the in-memory SVG bytes).
export { imageType, isSizelessSvgText } from "./image-meta.ts";

export const isSizeless = (_file: string): boolean => false;
