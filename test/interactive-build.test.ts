// The interactive archetype's build, end to end through Vite, on the template (interactive/): one build checks the
// app's components and plays every playthrough against its core, then writes the start page, without any script,
// and the app page, which loads the client module, in each language, with the archetype marker, the routes as links
// and anchors, and 404.html. A bilingual app gets a page tree per language.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { build } from "vite-plus";
import { interactive } from "../runtime/interactive/plugin.ts";
import { edit, interactiveApp, withDependency } from "./interactive-app.ts";

const read = (root: string, file: string) => readFileSync(join(root, "dist", file), "utf8");

test("the template builds: a start page without script, and the app page with the client module", async () => {
  const root = interactiveApp();
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  const start = read(root, "index.html");
  expect(start).toContain('<html lang="de">');
  expect(start).toContain('<meta name="lernapps-archetype" content="interactive" />');
  expect(start).toContain("<title>Buchstaben tippen</title>");
  expect(start).toContain("<h1>Buchstaben tippen</h1>");
  expect(start).toContain('<noscript><p class="interactive-noscript">');
  expect(start).toContain('<a class="interactive-start" href="app/">');
  expect(start).toContain('<a href="app/#grundreihe">Grundreihe</a>');
  expect(start).toContain('<h2 id="zehn-finger">Warum die Grundreihe?</h2>');
  expect(start).toContain("<li>Ich kann die Buchstaben der Grundreihe auf der Tastatur finden.</li>");
  expect(start).not.toContain("<script");
  expect(start).not.toContain("modulepreload");
  const app = read(root, "app/index.html");
  // the heading line: the title as the h1, and the slot, hidden until an app fills it
  expect(app).toContain(
    '<div class="interactive-title"><h1>Buchstaben tippen</h1><div class="interactive-title-slot" hidden></div><a class="interactive-howto-link" href="../">So geht\'s</a></div>',
  );
  expect(app.match(/<h1>/g)).toHaveLength(1);
  // one language: no header, and no link with the app's name anywhere in the frame (the title is the h1)
  for (const html of [start, app]) {
    expect(html).not.toContain("<header");
    expect(html).not.toContain("interactive-brand");
  }
  // the routes' anchors, empty marks before the skip link; two routes as tabs; the app, where the skip link leads
  expect(app).toContain(
    '<span class="interactive-route-anchors" aria-hidden="true"><span id="grundreihe"></span><span id="obere-reihe"></span></span>\n<a class="page-skip" href="#app-inhalt">Zum Inhalt springen</a>',
  );
  expect(app).toContain(
    '<nav class="interactive-routes interactive-route-tabs" aria-label="Auswahl"><ul><li><a href="#grundreihe" data-route="grundreihe">Grundreihe</a></li>',
  );
  expect(app).not.toContain("interactive-route-menu");
  expect(app).toContain(
    '<div class="interactive-app" id="app-inhalt" tabindex="-1" data-routes="[&quot;grundreihe&quot;,&quot;obere-reihe&quot;]">',
  );
  // the start page has neither
  expect(start).not.toContain("page-skip");
  expect(start).not.toContain("interactive-route-anchors");
  expect(app).toContain('<a href="../">Zur Startseite</a>');
  // the client module and the stylesheet, at the page's depth
  const script = /<script type="module" crossorigin src="([^"]+)"/.exec(app)?.[1] ?? "";
  expect(script).toMatch(/^\.\.\/assets\/index-[\w-]+\.js$/);
  expect(existsSync(join(root, "dist/app", script))).toBe(true);
  for (const [page, html] of [
    ["", start],
    ["app/", app],
  ] as const) {
    const href = /<link rel="stylesheet" crossorigin href="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(existsSync(join(root, "dist", page, href)), `${page}: ${href}`).toBe(true);
  }
  expect(read(root, "404.html")).toContain('<meta name="robots" content="noindex" />');
}, 60_000);

test("a bilingual app: German at the root, English below en/, each with its language and a switch", async () => {
  const root = interactiveApp();
  writeFileSync(
    join(root, "src/app.yaml"),
    [
      "title: { de: Buchstaben tippen, en: Typing letters }",
      "description: { de: Du tippst Buchstaben., en: You type letters. }",
      "howto: { de: Tippe den Buchstaben., en: Type the letter. }",
      "competencies: [{ de: Ich kann tippen., en: I can type. }]",
      "languages: [de, en]",
      "routes:",
      "  - { id: grundreihe, title: { de: Grundreihe, en: Home row } }",
      "  - { id: obere-reihe, title: { de: Obere Reihe, en: Top row } }",
      "",
    ].join("\n"),
  );
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  const en = read(root, "en/index.html");
  expect(en).toContain('<html lang="en">');
  expect(en).toContain("<h1>Typing letters</h1>");
  expect(en).toContain('<link rel="alternate" hreflang="de" href="../" />');
  // two languages: a header with the language switch and nothing else
  expect(en).toMatch(/<header class="page-header"><nav class="page-languages"[^>]*><ul>.*<\/ul><\/nav><\/header>/);
  expect(en).not.toContain("interactive-brand");
  expect(en).toContain('<a href="../" hreflang="de" lang="de">Deutsch</a>');
  expect(en).toContain('<a class="interactive-start" href="../en/app/">Let\'s go</a>');
  const enApp = read(root, "en/app/index.html");
  expect(enApp).toContain('<a href="#grundreihe" data-route="grundreihe">Home row</a>');
  expect(enApp).toContain('<a class="page-skip" href="#app-inhalt">Skip to content</a>');
  expect(existsSync(join(root, "dist/en/app", /src="([^"]+\.js)"/.exec(enApp)?.[1] ?? "-"))).toBe(true);
  expect(read(root, "app/index.html")).toContain('<a href="../en/app/" hreflang="en" lang="en">English</a>');
}, 60_000);

/** The template with the seven routes in two groups of the fixture interactive-params, and their lessons. */
function withManyRoutes(root: string): void {
  const fixture = join(import.meta.dirname, "fixtures/interactive-params/src");
  const yaml = readFileSync(join(fixture, "app.yaml"), "utf8");
  // in German only, as the template is, and without the descriptions
  const routes = yaml
    .slice(yaml.indexOf("groups:\n"))
    .replaceAll(/^ {4}description: .*\n/gm, "")
    .replaceAll(/\{ de: ([^,}]+), en: [^}]+\}/g, "$1");
  const app = readFileSync(join(root, "src/app.yaml"), "utf8");
  writeFileSync(join(root, "src/app.yaml"), app.replace(/^routes:\n(?: {2}.*\n| {4}.*\n)*/m, routes));
  writeFileSync(join(root, "src/data/lessons.json"), readFileSync(join(fixture, "data/lessons.json")));
}

test("more than five routes: a menu Aufgaben (n), by group, the routes without a group first", async () => {
  const root = interactiveApp();
  withManyRoutes(root);
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  const app = read(root, "app/index.html");
  expect(app).not.toContain("interactive-route-tabs");
  expect(app).toContain(
    '<div class="interactive-layout"><details class="interactive-route-menu"><summary><span>Aufgaben (7)</span><span class="interactive-route-current">Grundreihe</span></summary><nav class="interactive-routes interactive-route-panel" aria-label="Aufgaben (7)"><ol><li><a href="#grundreihe" data-route="grundreihe">Grundreihe</a></li></ol><h2 class="interactive-route-group">Buchstaben</h2><ol><li><a href="#obere-reihe" data-route="obere-reihe">Obere Reihe</a></li>',
  );
  expect(app).toContain('<h2 class="interactive-route-group">Zahlen und Zeichen</h2>');
  expect(app).toMatch(/<\/details><div class="interactive-app" id="app-inhalt"/);
  for (const id of ["grundreihe", "untere-reihe", "alles"]) expect(app).toContain(`<span id="${id}"></span>`);
}, 60_000);

test("navigation: none lists no routes on the app page, but keeps their anchors", async () => {
  const root = interactiveApp();
  edit(root, "app.yaml", "routes:\n", "navigation: none\nroutes:\n");
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  const app = read(root, "app/index.html");
  expect(app).not.toContain("interactive-routes");
  expect(app).toContain('<span id="grundreihe"></span>');
  expect(app).toContain('<a class="page-skip" href="#app-inhalt">');
  // the start page lists them all the same
  expect(read(root, "index.html")).toContain('<a href="app/#grundreihe">Grundreihe</a>');
}, 60_000);

test("a route's group is one of groups, and each group has a route", async () => {
  const root = interactiveApp();
  edit(
    root,
    "app.yaml",
    "routes:\n",
    "groups:\n  - { id: reihen, title: Reihen }\n  - { id: leer, title: Leer }\nroutes:\n",
  );
  edit(root, "app.yaml", "  - id: obere-reihe\n", "  - id: obere-reihe\n    group: zeichen\n");
  edit(root, "app.yaml", "  - id: grundreihe\n", "  - id: grundreihe\n    group: reihen\n");
  const message = await build({
    root,
    base: "./",
    logLevel: "silent",
    configFile: false,
    plugins: [interactive()],
  }).then(
    () => "",
    (error: unknown) => (error instanceof Error ? error.message : String(error)),
  );
  expect(message).toContain("zeichen is not a group of src/app.yaml; use one of reihen, leer");
  expect(message).toContain("no route has group: leer; give it a route or leave it out");
}, 60_000);

test("a component imports a library in the dependencies of package.json, and the build bundles it", async () => {
  const root = interactiveApp();
  withDependency(root);
  edit(
    root,
    "ui/App.vue",
    'import de from "../messages/de.json";\n',
    'import de from "../messages/de.json";\nimport { stringify } from "yaml";\n',
  );
  edit(
    root,
    "ui/App.vue",
    "const t = translator(de);\n",
    "const t = translator(de);\nconst lessonText = computed(() => stringify({ route: props.state.route }));\n",
  );
  edit(
    root,
    "ui/App.vue",
    '<p class="prompt">',
    '<p class="lesson" hidden>{{ lessonText }}</p>\n      <p class="prompt">',
  );
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  const app = read(root, "app/index.html");
  const script = /<script type="module" crossorigin src="([^"]+)"/.exec(app)?.[1] ?? "";
  // the library is in the app's own bundle, not loaded from elsewhere
  expect(readFileSync(join(root, "dist/app", script), "utf8")).not.toMatch(/from\s*["']yaml["']/);
}, 60_000);

test("a playthrough's params reach the core whole, the same at every start; without params the core gets {}", async () => {
  const root = interactiveApp();
  // a challenge as long as the ones lernapps/coding links with (?c=…), in the characters of base64url
  const challenge = "AbC-_09".repeat(300);
  edit(
    root,
    "core/index.ts",
    "export function start(seed: number, route: string): State {\n",
    [
      // the default for its own start of the next round, which passes no params
      "export function start(seed: number, route: string, params: Record<string, string> = {}): State {",
      '  if (JSON.stringify(Object.keys(params)) !== (params["c"] === undefined ? "[]" : \'["c","level"]\'))',
      '    throw new Error(`params ${Object.keys(params).join(", ")}`);',
      '  if (params["c"] !== undefined && params["c"].length !== 2100) throw new Error("a shortened challenge");',
      "",
    ].join("\n"),
  );
  edit(root, "playthroughs/grundreihe.yaml", "seed: 1\n", `seed: 1\nparams: { c: "${challenge}", level: "2" }\n`);
  await build({ root, base: "./", logLevel: "silent", configFile: false, plugins: [interactive()] });
  expect(existsSync(join(root, "dist/app/index.html"))).toBe(true);
}, 60_000);
