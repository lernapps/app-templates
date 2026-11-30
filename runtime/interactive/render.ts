// Renders the pages of an interactive app at build time from src/app.yaml, in each of its languages (German at the
// root, every other language below /<language>/):
// - the start page (index.html): what the app does, a link into the app, its routes, how to play, what a learner
//   learns, and the background sections; complete static HTML, with a <noscript> note that the app needs JavaScript;
// - the app page (app/index.html): the heading line (the title, and the hidden slot that the app's title component is
//   mounted into, interactive.ts), a <noscript> note, the routes as links to their anchors (#<id>, each the
//   id of its list item, so that a topic app/#<id> of the catalog entry finds it), and the element the app's root
//   component is mounted into (interactive.ts).
// Each page has its language, its alternates, the archetype marker, and the footer with imprint and privacy notice. The
// header holds the language switch of plain links and nothing else (no link with the app's name: the title is the h1,
// and the way back to the catalog is the platform's); an app with one language has no header. The end-to-end tests rely on the classes and ids written here.
import { inLanguage, type Text } from "../shared/languages.ts";
import { alternateLinks, languageRoot, pageFooter, pageHeader, relative } from "../shared/pages.ts";
import { plain, renderMarkdown } from "../shared/text/markdown.ts";
import type { App } from "./load.ts";
import { message, type Messages } from "./messages.ts";

/** The address of the app page, from a language tree's root. */
export const APP_PAGE = "app/";

/** A page of the app in one language. */
export interface Page {
  kind: "start" | "app";
  lang: string;
  /** Where the page is, from the app's root: "", "app/", "en/", "en/app/". */
  path: string;
  /** The same page's address within any language tree: "" or "app/". */
  local: string;
}

/** A page, rendered: what goes into the shell's head and body. */
export interface RenderedPage {
  page: Page;
  head: string;
  body: string;
}

/** Every page of the app, in every language. */
export function pages(app: App): Page[] {
  return app.languages.flatMap((lang) =>
    (["start", "app"] as const).map((kind) => {
      const local = kind === "start" ? "" : APP_PAGE;
      return { kind, lang, path: `${languageRoot(lang)}${local}`, local };
    }),
  );
}

/** The ids of the routes, in order: the app page's anchors. */
export const routeIds = (app: App): string[] => (app.routes ?? []).map((route) => route.id);

/** One page of the app. */
export function renderPage(app: App, page: Page): RenderedPage {
  const { lang, path } = page;
  const t = (key: keyof Messages) => plain(message(lang, key));
  const text = (value: Text) => plain(inLanguage(value, lang));
  /** A link from this page to `to` (from the language tree's root). */
  const to = (target: string) => relative(path, `${languageRoot(lang)}${target}`);
  const markdown = (value: Text) =>
    renderMarkdown(inLanguage(value, lang), (href) => (href.startsWith("/") ? to(href.slice(1)) : href));
  const title = text(app.title);
  const header = pageHeader({
    ...page,
    languages: app.languages,
    label: t("languages"),
    name: (other) => plain(message(other, "language")),
  });
  const footer = pageFooter({ footer: t("footer"), imprint: t("imprint"), privacy: t("privacy") });
  const routes = app.routes ?? [];
  let main: string;
  let routeAnchors = "";
  if (page.kind === "start") {
    const routeList =
      routes.length === 0
        ? ""
        : `<section class="interactive-section"><h2>${t("routes")}</h2><ul class="interactive-route-list">${routes
            .map((route) => {
              const description =
                route.description === undefined
                  ? ""
                  : ` <span class="interactive-description">${text(route.description)}</span>`;
              return `<li><a href="${to(`${APP_PAGE}#${route.id}`)}">${text(route.title)}</a>${description}</li>`;
            })
            .join("")}</ul></section>`;
    main = [
      `<h1>${title}</h1>`,
      `<div class="interactive-intro">${markdown(app.description)}</div>`,
      `<noscript><p class="interactive-noscript">${t("noscript")}</p></noscript>`,
      `<p class="interactive-play"><a class="interactive-start" href="${to(APP_PAGE)}">${t("play")}</a></p>`,
      routeList,
      `<section class="interactive-section interactive-howto"><h2>${t("howto")}</h2>${markdown(app.howto)}</section>`,
      `<section class="interactive-section"><h2>${t("competencies")}</h2><ul class="interactive-competencies">${app.competencies
        .map((competency) => `<li>${text(competency)}</li>`)
        .join("")}</ul></section>`,
      ...(app.sections ?? []).map(
        (section) =>
          `<section class="interactive-section"><h2 id="${section.id}">${text(section.title)}</h2>${markdown(section.text)}</section>`,
      ),
    ]
      .filter((part) => part !== "")
      .join("\n");
  } else {
    // DRAFT (#256): the app page's shell. A bar above the app with the routes as a menu (navigation: bar, the
    // default), beside the app on a wide screen (navigation: sidebar), as tabs when there are few and no groups, or
    // none (the app has its own overview). The routes by group (groups, route.group). The heading line holds the
    // title, the app's slot, "So geht's" and the language switch, each a target of at least 44 px.
    const navigation = app.navigation ?? "bar";
    const groups = app.groups ?? [];
    const ungrouped = routes.filter((route) => !groups.some((group) => group.id === route.group));
    const grouped = [
      { title: undefined as Text | undefined, routes: ungrouped },
      ...groups.map((group) => ({
        title: group.title as Text | undefined,
        routes: routes.filter((route) => route.group === group.id),
      })),
    ].filter((group) => group.routes.length > 0);
    const routeLink = (route: (typeof routes)[number]) =>
      `<li><a href="#${route.id}" data-route="${route.id}">${text(route.title)}</a></li>`;
    const list = grouped
      .map(
        (group) =>
          `<section class="interactive-route-group">${group.title === undefined ? "" : `<h2 class="interactive-route-group-title">${text(group.title)}</h2>`}<ol>${group.routes.map(routeLink).join("")}</ol></section>`,
      )
      .join("");
    const first = routes[0];
    const tabs = groups.length === 0 && routes.length <= 5;
    // the anchors of the routes (app/#<id>, a topic of the catalog entry): empty and always rendered, at the top of the page,
    // so that the browser neither scrolls into the menu nor past the title to find them
    const anchors = `<span class="interactive-route-anchors" aria-hidden="true">${routes.map((route) => `<span id="${route.id}"></span>`).join("")}</span>`;
    // before the skip link: an address with #<id> starts the keyboard's way through the page there
    if (routes.length > 0) routeAnchors = anchors;
    let nav = "";
    if (routes.length > 0 && navigation !== "none") {
      nav = tabs
        ? `<nav class="interactive-routes interactive-route-tabs" aria-label="${t("routes")}"><ul>${routes.map(routeLink).join("")}</ul></nav>`
        : `<nav class="interactive-routes interactive-bar" aria-label="${t("routes")}">` +
          `<a class="interactive-step" data-step="previous" href="#${first?.id ?? ""}" hidden><span aria-hidden="true">‹</span><span class="interactive-label">${t("previous")}</span></a>` +
          `<details class="interactive-route-menu"><summary><span class="interactive-route-where"><span class="interactive-route-group-now"></span><span class="interactive-route-count"></span></span><span class="interactive-route-current">${first === undefined ? "" : text(first.title)}</span></summary>` +
          `<div class="interactive-route-panel"><p class="interactive-route-all">${t("allRoutes")}</p>${list}</div></details>` +
          `<a class="interactive-step" data-step="next" href="#${routes[1]?.id ?? ""}"><span class="interactive-label">${t("next")}</span><span aria-hidden="true">›</span></a></nav>`;
    }
    const languages = header.replace(/^<header class="page-header">/, "").replace(/<\/header>$/, "");
    main = [
      `<div class="interactive-title"><h1>${title}</h1><div class="interactive-title-slot" hidden></div><div class="interactive-tools"><a class="interactive-howto-link" href="${to("")}">${t("howto")}</a>${languages}</div></div>`,
      `<noscript><p class="interactive-noscript">${t("noscriptApp")} <a href="${to("")}">${t("toStart")}</a></p></noscript>`,
      nav,
      `<div class="interactive-app" id="app-inhalt" tabindex="-1" data-routes="${plain(JSON.stringify(routeIds(app)))}" data-route-count="${plain(t("routeOf"))}"></div>`,
    ]
      .filter((part) => part !== "")
      .join("\n");
    if (navigation === "sidebar" && !tabs && nav !== "") {
      main = main
        .replace(nav, "")
        .replace(
          /<div class="interactive-app"/,
          `<div class="interactive-layout">${nav}<div class="interactive-content"><div class="interactive-app"`,
        );
      main += "</div></div>";
    }
  }
  const appPage = page.kind === "app";
  const navigationClass = appPage ? ` interactive--${app.navigation ?? "bar"}` : "";
  const skip = `<a class="page-skip" href="#${appPage ? "app-inhalt" : "inhalt"}">${t("skip")}</a>`;
  const body = [
    routeAnchors,
    skip,
    appPage ? "" : header,
    `<main class="interactive${navigationClass}" id="inhalt">`,
    main,
    `</main>`,
    footer,
  ]
    .filter((part) => part !== "")
    .join("\n");
  const head = [
    `<title>${page.kind === "start" ? title : `${t("play")} – ${title}`}</title>`,
    `<meta name="description" content="${plain(inLanguage(app.description, lang).replace(/\s+/g, " ").trim())}" />`,
    `<meta name="lernapps-archetype" content="interactive" />`,
    ...alternateLinks({ ...page, languages: app.languages }),
  ].join("\n    ");
  return { page, head, body };
}
