// Default placeholder for the single-HTML assets (CSS + pre-bundled client JS).
// Replaced at build time by scripts/build-browser.ts with the real explainer.css and minified single-html-client.js.

export interface SingleHtmlAssets {
  readonly css: string;
  readonly clientJs: string;
}

export const singleHtmlAssets: SingleHtmlAssets = {
  css: "",
  clientJs: "",
};
