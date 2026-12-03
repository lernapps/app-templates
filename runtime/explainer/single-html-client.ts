// Client runtime embedded inside a single-HTML explainer bundle (single-html.ts).
// Handles hash-based navigation (#/<route>) between pre-rendered pages, keeps in-page section links working,
// and re-runs startExplainer with an AbortSignal on every route switch so listeners never leak.
import { startExplainer } from "./explainer.ts";

interface BundledPage {
  title: string;
  lang: string;
  body: string;
}

type PageMap = Record<string, BundledPage>;

const EXTERNAL_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

function readPages(): PageMap {
  const el = document.getElementById("explainer-single-pages");
  if (!el?.textContent) return {};
  try {
    return JSON.parse(el.textContent) as PageMap;
  } catch {
    return {};
  }
}

/** Normalises a route path like "/kapitel/seite" or "./kapitel/" to "kapitel/seite/" (or "" for root). */
function normalizeRoute(raw: string): string {
  const cleaned = raw.replace(/^\/+/, "").replace(/index\.html$/, "");
  if (cleaned === "" || cleaned === "/") return "";
  return cleaned.endsWith("/") ? cleaned : `${cleaned}/`;
}

/** Parses location.hash of the form "#/<route>" or "#/<route>#<anchor>". */
function parseHash(hash: string): { route: string; anchor?: string } | undefined {
  if (!hash.startsWith("#/")) return undefined;
  const rest = hash.slice(2);
  const hashAt = rest.indexOf("#");
  if (hashAt < 0) return { route: normalizeRoute(rest) };
  return {
    route: normalizeRoute(rest.slice(0, hashAt)),
    anchor: decodeURIComponent(rest.slice(hashAt + 1)),
  };
}

function startSingleHtml(): void {
  const root = document.getElementById("explainer-single-root");
  if (!root) {
    startExplainer(document);
    return;
  }
  const pages = readPages();
  const defaultRoute = "" in pages ? "" : (Object.keys(pages)[0] ?? "");
  let currentRoute = defaultRoute;
  let controller = new AbortController();

  const renderRoute = (route: string, anchor?: string, pushHash = false) => {
    const target = route in pages ? route : defaultRoute;
    const page = pages[target];
    if (!page) return;
    currentRoute = target;
    controller.abort();
    controller = new AbortController();
    document.documentElement.lang = page.lang;
    document.title = page.title;
    root.innerHTML = page.body;
    if (pushHash) {
      const nextHash = anchor ? `#/${target}#${encodeURIComponent(anchor)}` : `#/${target}`;
      try {
        if (window.location.hash !== nextHash) window.location.hash = nextHash;
      } catch {
        // opaque sandbox restrictions
      }
    }
    startExplainer(document, controller.signal);
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) el.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  root.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href) return;
    // Let external links open normally (or outside sandbox)
    if (EXTERNAL_SCHEME.test(href) || href.startsWith("//")) return;
    // In-page anchor link (#section)
    if (href.startsWith("#") && !href.startsWith("#/")) {
      const id = decodeURIComponent(href.slice(1));
      const el = document.getElementById(id);
      if (el) {
        event.preventDefault();
        el.scrollIntoView();
      }
      return;
    }
    // Hash route link (#/...)
    if (href.startsWith("#/")) {
      const parsed = parseHash(href);
      if (parsed && parsed.route in pages) {
        event.preventDefault();
        renderRoute(parsed.route, parsed.anchor, true);
      }
      return;
    }
    // Relative route link emitted by render.ts (e.g. "../", "kapitel/seite/", "kapitel/seite/#regel")
    try {
      const resolved = new URL(href, `https://app.invalid/${currentRoute}`);
      if (resolved.origin !== "https://app.invalid") return;
      const target = normalizeRoute(resolved.pathname);
      const anchor = resolved.hash ? decodeURIComponent(resolved.hash.slice(1)) : undefined;
      if (target in pages) {
        event.preventDefault();
        renderRoute(target, anchor, true);
      }
    } catch {
      // ignore unparseable href
    }
  });

  window.addEventListener("hashchange", () => {
    const parsed = parseHash(window.location.hash);
    if (parsed && parsed.route !== currentRoute && parsed.route in pages) {
      renderRoute(parsed.route, parsed.anchor, false);
    }
  });

  const initial = parseHash(window.location.hash);
  if (initial && initial.route in pages && initial.route !== defaultRoute) {
    renderRoute(initial.route, initial.anchor, false);
  } else {
    startExplainer(document, controller.signal);
    if (initial?.anchor) {
      document.getElementById(initial.anchor)?.scrollIntoView();
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startSingleHtml, { once: true });
} else {
  startSingleHtml();
}
