// Streamlined entry and learning-path navigation for explainers, and back-link on interactive /app/ pages.
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { loadSite } from "../runtime/explainer/load.ts";
import { renderPage } from "../runtime/explainer/render.ts";
import { routes } from "../runtime/explainer/routes.ts";
import { loadInteractive } from "../runtime/interactive/load.ts";
import { pages as interactivePages, renderPage as renderInteractive } from "../runtime/interactive/render.ts";

test("explainer start page links primary CTA to the first non-recap page and renders chapter accordions", () => {
  const site = loadSite(join(import.meta.dirname, "../explainer"));
  const startRoute = routes(site).find((r) => r.kind === "start" && r.lang === "de");
  expect(startRoute).toBeDefined();
  const rendered = renderPage(site, startRoute!);
  expect(rendered.body).toContain('class="explainer-start-cta"');
  expect(rendered.body).toContain('data-continue-template="Weiterlernen: {title}"');
  expect(rendered.body).toContain("Loslegen:");
  // multi-chapter apps use collapsible <details> instead of redundant chapter-page links
  if (site.chapters.length > 1) {
    expect(rendered.body).toContain('<details class="explainer-chapter-group" open>');
    expect(rendered.body).not.toContain('class="explainer-chapter-link"');
  }
});

test("the first learning page shows the app's intro in an open box; no other page does", () => {
  const site = loadSite(join(import.meta.dirname, "../explainer"));
  const pages = routes(site).filter((r) => r.kind === "page" && r.lang === "de");
  const bodies = pages.map((route) => ({ route, body: renderPage(site, route).body }));
  const withBox = bodies.filter(({ body }) => body.includes('class="explainer-intro-box"'));
  // exactly one page, the one the start button leads to, and not a recap page
  expect(withBox).toHaveLength(1);
  const [only] = withBox;
  expect(only!.route.page?.recap).toBeUndefined();
  const start = renderPage(
    site,
    routes(site).find((r) => r.kind === "start" && r.lang === "de")!,
  ).body;
  const first = site.chapters.flatMap((chapter) => chapter.pages).find((page) => page.recap === undefined);
  expect(only!.route.page).toBe(first);
  expect(only!.body).toContain('<details class="explainer-intro-box" open><summary>Worum geht es?</summary>');
  expect(only!.body).toContain('<div class="explainer-intro">');
  // the start page keeps its own intro, without the box
  expect(start).not.toContain("explainer-intro-box");
});

test("the example explainer starts with a recap page whose banner leads to the first lesson page, which shows the intro", () => {
  const site = loadSite(join(import.meta.dirname, "../explainer"));
  const page = (path: string) =>
    renderPage(
      site,
      routes(site).find((route) => route.kind === "page" && route.lang === "de" && route.path === path)!,
    ).body;
  const recap = page("prozent/das-brauchst-du/");
  expect(site.chapters[0]?.pages[0]?.recap).toBeDefined();
  expect(recap).toContain('class="explainer-recap-skip"');
  expect(recap).toContain('href="../../prozent/prozentwert/"');
  expect(recap).not.toContain("explainer-intro-box");
  const lesson = page("prozent/prozentwert/");
  expect(lesson).toContain('class="explainer-intro-box"');
  expect(lesson).not.toContain("explainer-recap-skip");
});

test("explainer start page shows every chapter open, with every page (#255)", () => {
  // the fixture with two chapters, as the src/ of an app
  const root = mkdtempSync(join(tmpdir(), "explainer-start-"));
  cpSync(join(import.meta.dirname, "fixtures/explainer-all-blocks"), join(root, "src"), { recursive: true });
  const site = loadSite(root, 0);
  rmSync(root, { recursive: true, force: true });
  expect(site.chapters.length).toBeGreaterThan(1);
  const startRoute = routes(site).find((r) => r.kind === "start" && r.lang === "de");
  const rendered = renderPage(site, startRoute!);
  const groups = rendered.body.match(/<details class="explainer-chapter-group"[^>]*>/g) ?? [];
  expect(groups).toEqual(site.chapters.map(() => '<details class="explainer-chapter-group" open>'));
  for (const chapter of site.chapters) {
    for (const page of chapter.pages) expect(rendered.body).toContain(`data-page-key="${chapter.id}/${page.id}"`);
  }
});

test("explainer content page renders progress bar, sidebar learning-path nav, and storage/page-key attributes", () => {
  const site = loadSite(join(import.meta.dirname, "../explainer"));
  const pageRoute = routes(site).find((r) => r.kind === "page" && r.lang === "de");
  expect(pageRoute).toBeDefined();
  const rendered = renderPage(site, pageRoute!);
  expect(rendered.body).toContain('class="explainer-progress"');
  expect(rendered.body).toContain('class="explainer-layout"');
  expect(rendered.body).toContain('class="explainer-sidebar"');
  expect(rendered.body).toContain('<details class="explainer-nav">');
  expect(rendered.body).toContain('aria-current="page"');
  expect(rendered.body).toContain("data-storage=");
  expect(rendered.body).toContain("data-page-key=");
});

test("interactive /app/ page includes a link back to the start page (howto)", () => {
  const { app } = loadInteractive(join(import.meta.dirname, "../interactive"));
  const appRoute = interactivePages(app).find((p) => p.kind === "app" && p.lang === "de");
  expect(appRoute).toBeDefined();
  const rendered = renderInteractive(app, appRoute!);
  expect(rendered.body).toContain('class="interactive-howto-link"');
  expect(rendered.body).toContain('href="../"');
});
