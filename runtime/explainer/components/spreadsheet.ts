// The spreadsheet building block in the browser (@lernapps/app-templates/explainer/components/spreadsheet,
// dec-spreadsheet): Vue components that an app's own component wraps, with their texts in German and English (every
// other language gets the English ones; the prop texts replaces any by its id, spreadsheet-texts.ts). Ported from
// Rechenblatt.vue, Gitter.vue/.ts, FormelAufgabe.vue and Datenfluss.vue/.ts of lernapps/informatik-tabellen at
// de43f65c52ae7c4b72b5aac6464652ebe2683cb1 (MIT), with English names.
//
// - Spreadsheet: a sheet to look at and try out. The grid is a table; each cell is marked by its type with a symbol and
//   a label, not by colour alone. A cell is chosen by click or with the arrow keys; with `editable` its content can be
//   changed (Enter), and everything works out again. With `copy` a button copies a formula into more cells. Arrows,
//   and a sentence below the grid, show which cells the chosen formula reads from.
// - SpreadsheetExercise: the input of a spreadsheet exercise (spreadsheet-logic.ts). It shows the task's sheet and a
//   labelled field for the formula of the target cell, works it out at once, and emits answer with the formula and
//   the page's language (FormulaAnswer), undefined while the field is empty. The cells it is copied to show it once
//   the explainer checked the answer.
// - SpreadsheetFlow: the data flow of the same cells, a box per cell with arrows from the cells a formula reads to its
//   cell, and with `expand` the formula of one cell as a box per step of the calculation; the arrows as text too.
import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
  type PropType,
  type VNode,
} from "vue";
import {
  asText,
  build,
  cellName,
  columnName,
  contentOf,
  evaluator,
  formulaContent,
  nodesOf,
  notation,
  offset,
  parse,
  rangeCells,
  refText,
  shift,
  size,
  sourcesOf,
  type CellDef,
  type Content,
  type Evaluator,
  type Functions,
  type Node,
  type Parsed,
  type Sheet,
  type Value,
} from "./spreadsheet-formula.ts";
import type { FormulaAnswer, SpreadsheetTask } from "./spreadsheet-logic.ts";
import { textIn, type Texts } from "./spreadsheet-texts.ts";

export type { CellDef, Functions } from "./spreadsheet-formula.ts";
export type { FormulaAnswer, SpreadsheetTask } from "./spreadsheet-logic.ts";
export type { Texts } from "./spreadsheet-texts.ts";

/** A cell as the grid shows it. */
export interface ShownCell {
  cell: string;
  text: string;
  kind: Value["type"];
  symbol: string;
  label: string;
}

/** An arrow from a cell a formula reads to the formula's cell; `fixed` for a reference with $. */
export interface Arrow {
  from: string;
  to: string;
  fixed: boolean;
}

const SYMBOL: Record<string, string> = { number: "#", text: "Abc", error: "!", empty: "" };

type Say = (id: string, values?: Record<string, string>) => string;
const sayer =
  (lang: string, texts: Texts = {}): Say =>
  (id, values) =>
    textIn(lang, id, values, texts);

/** The cells of rows × columns of a sheet, with their values, symbols and labels for a screen reader. */
export function shownCells(sheet: Sheet, run: Evaluator, lang: string, say: Say, columns: number, rows: number) {
  const out: ShownCell[] = [];
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const cell = cellName(col, row);
      const value = run.value(cell);
      const text = asText(value, lang);
      const content = sheet[cell];
      const type = say("type-" + value.type);
      const label =
        content?.kind === "formula"
          ? say("cell-formula", { cell, type, formula: content.text })
          : say("cell", { cell, type });
      const symbol = value.type === "bool" ? (value.value ? "✓" : "✗") : (SYMBOL[value.type] ?? "");
      out.push({ cell, text, kind: value.type, symbol, label });
    }
  return out;
}

/** The arrows of the formula in `cell`: from each cell it reads to `cell`. */
export function arrowsOf(sheet: Sheet, cell: string | undefined): Arrow[] {
  const content = cell === undefined ? undefined : sheet[cell];
  if (cell === undefined || content?.kind !== "formula" || !content.parsed.ok) return [];
  return nodesOf(content.parsed.node).flatMap((k): Arrow[] => {
    if (k.kind === "ref")
      return [{ from: cellName(k.ref.col, k.ref.row), to: cell, fixed: k.ref.absCol || k.ref.absRow }];
    if (k.kind !== "range") return [];
    const fixed = k.from.absCol || k.from.absRow || k.to.absCol || k.to.absRow;
    return rangeCells(k.from, k.to).map(([c, r]) => ({ from: cellName(c, r), to: cell, fixed }));
  });
}

/** What is wrong with a cell's content or value, in words; "" for nothing. */
export function explanation(content: Content | undefined, value: Value, lang: string, say: Say, functions?: Functions) {
  if (content?.kind === "formula" && !content.parsed.ok) {
    const { reason, info } = content.parsed.error;
    return say("parse-" + reason, { info: info ?? "", separator: notation(lang, functions).separator });
  }
  return value.type === "error"
    ? say("error-" + value.reason, { code: asText(value, lang), info: value.info ?? "" })
    : "";
}

/** The sentence of the arrows, for every reader: which cells `cell` reads from. */
const readsText = (arrows: readonly Arrow[], cell: string, say: Say) =>
  arrows.length === 0
    ? ""
    : `${say("reads", { cell, cells: [...new Set(arrows.map((a) => a.from))].join(", ") })} ${say(arrows.some((a) => a.fixed) ? "arrows-fixed" : "arrows", { cell })}`;

const range = (cells: readonly string[]) => (cells.length > 1 ? `${cells[0]}–${cells.at(-1)}` : (cells[0] ?? ""));

/** The legend of the symbols: number, text, Boolean value, error value, and "just worked out again". */
function legend(say: Say, fresh: boolean): VNode {
  const items = [
    ["number", "#", "type-number"],
    ["text", "Abc", "type-text"],
    ["bool", "✓ ✗", "type-bool"],
    ["error", "!", "type-error"],
    ...(fresh ? [["fresh", "", "legend-new"]] : []),
  ];
  return h(
    "ul",
    { class: "explainer-sheet-legend" },
    items.map(([kind, symbol, id]) =>
      h("li", { class: `explainer-sheet-${kind}` }, [
        h("span", { class: "explainer-sheet-legend-symbol", "aria-hidden": "true" }, symbol),
        " ",
        say(id ?? ""),
      ]),
    ),
  );
}

/** The grid of a sheet: cells with value and symbol, a chosen cell, arrows from the cells a formula reads. */
const Grid = defineComponent({
  name: "SpreadsheetGrid",
  props: {
    columns: { type: Number, required: true },
    rows: { type: Number, required: true },
    cells: { type: Array as PropType<readonly ShownCell[]>, required: true },
    selected: { type: String as PropType<string | undefined>, default: undefined },
    marked: { type: Array as PropType<readonly string[]>, default: () => [] },
    fresh: { type: Array as PropType<readonly string[]>, default: () => [] },
    arrows: { type: Array as PropType<readonly Arrow[]>, default: () => [] },
    name: { type: String, required: true },
  },
  emits: { select: (_cell: string) => true },
  setup(props, { emit }) {
    const tip = `${useId()}-tip`;
    const wrapper = ref<HTMLElement | null>(null);
    const lines = ref<{ x1: number; y1: number; x2: number; y2: number; fixed: boolean; lx: number; ly: number }[]>([]);
    const area = ref({ w: 0, h: 0 });
    let stop: (() => void) | undefined;
    const box = (cell: string) => {
      const outer = wrapper.value;
      const element = outer?.querySelector<HTMLElement>(`[data-cell="${cell}"]`);
      if (!outer || !element) return undefined;
      const a = outer.getBoundingClientRect();
      const b = element.getBoundingClientRect();
      return {
        x: b.left - a.left + outer.scrollLeft + b.width / 2,
        y: b.top - a.top + b.height / 2,
        w: b.width / 2,
        h: b.height / 2,
      };
    };
    // how far from the middle of a box towards (dx, dy) its edge is
    const edge = (k: { w: number; h: number }, dx: number, dy: number) =>
      Math.min(dx ? k.w / Math.abs(dx) : Infinity, dy ? k.h / Math.abs(dy) : Infinity);
    function measure(): void {
      const outer = wrapper.value;
      if (!outer) return;
      area.value = { w: outer.scrollWidth, h: outer.scrollHeight };
      lines.value = props.arrows.flatMap((arrow) => {
        const a = box(arrow.from);
        const b = box(arrow.to);
        if (!a || !b || arrow.from === arrow.to) return [];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (!(d > 1) || a.w === 0 || b.w === 0) return [];
        const dx = (b.x - a.x) / d;
        const dy = (b.y - a.y) / d;
        const ta = edge(a, dx, dy);
        const tb = edge(b, dx, dy) + 2;
        if (!Number.isFinite(ta) || !Number.isFinite(tb)) return [];
        const x1 = a.x + dx * ta;
        const y1 = a.y + dy * ta;
        const x2 = b.x - dx * tb;
        const y2 = b.y - dy * tb;
        // the $ beside the middle of the arrow, across it
        return [
          { x1, y1, x2, y2, fixed: arrow.fixed, lx: (x1 + x2) / 2 - dy * 11 - 4, ly: (y1 + y2) / 2 + dx * 11 + 5 },
        ];
      });
    }
    onMounted(() => {
      measure();
      const observer = new ResizeObserver(() => measure());
      if (wrapper.value) observer.observe(wrapper.value);
      stop = () => observer.disconnect();
    });
    onBeforeUnmount(() => stop?.());
    watch(
      () => [props.arrows, props.cells],
      () => void nextTick(measure),
      { deep: true },
    );
    function onKeydown(event: KeyboardEvent, cell: string): void {
      const i = props.cells.findIndex((c) => c.cell === cell);
      const n = props.columns;
      const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n };
      const step = steps[event.key];
      if (step === undefined) return;
      const next = props.cells[i + step];
      // left and right stay in the row; by the key, not by the step, which is 1 for up and down too in one column
      const sideways = event.key === "ArrowRight" || event.key === "ArrowLeft";
      if (!next || (sideways && Math.floor((i + step) / n) !== Math.floor(i / n))) return;
      event.preventDefault();
      emit("select", next.cell);
      void nextTick(() => wrapper.value?.querySelector<HTMLElement>(`[data-cell="${next.cell}"]`)?.focus());
    }
    return () => {
      const n = props.columns;
      const focus = props.selected ?? props.cells[0]?.cell;
      const row = (r: number) =>
        h("tr", [
          h("th", { scope: "row" }, String(r + 1)),
          ...props.cells.slice(r * n, (r + 1) * n).map((c) =>
            h("td", [
              h(
                "button",
                {
                  type: "button",
                  "data-cell": c.cell,
                  class: [
                    "explainer-sheet-cell",
                    `explainer-sheet-${c.kind}`,
                    {
                      "explainer-sheet-selected": props.selected === c.cell,
                      "explainer-sheet-marked": props.marked.includes(c.cell),
                      "explainer-sheet-fresh": props.fresh.includes(c.cell),
                    },
                  ],
                  tabindex: focus === c.cell ? 0 : -1,
                  "aria-pressed": props.selected === c.cell ? "true" : "false",
                  onClick: () => emit("select", c.cell),
                  onKeydown: (event: KeyboardEvent) => onKeydown(event, c.cell),
                },
                [
                  h("span", { class: "explainer-sheet-symbol", "aria-hidden": "true" }, c.symbol),
                  h("span", { class: "explainer-sheet-value" }, c.text),
                  h("span", { class: "explainer-sheet-only-read" }, c.label),
                ],
              ),
            ]),
          ),
        ]);
      const children: VNode[] = [
        h(
          "table",
          {
            class: ["explainer-sheet-grid", { "explainer-sheet-narrow": n >= 4 }],
            "aria-label": props.name,
            style: { minWidth: `${1.5 + n * (n >= 4 ? 3.8 : 4.2)}rem` },
          },
          [
            h("thead", [
              h("tr", [
                h("th", { "aria-hidden": "true" }),
                ...Array.from({ length: n }, (_, i) => h("th", { scope: "col" }, columnName(i))),
              ]),
            ]),
            h(
              "tbody",
              Array.from({ length: props.rows }, (_, r) => row(r)),
            ),
          ],
        ),
      ];
      if (lines.value.length > 0) {
        const { w, h: height } = area.value;
        children.push(
          h(
            "svg",
            { class: "explainer-sheet-arrows", width: w, height, viewBox: `0 0 ${w} ${height}`, "aria-hidden": "true" },
            [
              h("defs", [
                h(
                  "marker",
                  { id: tip, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" },
                  [h("path", { d: "M0 0 L10 5 L0 10 z", class: "explainer-sheet-tip" })],
                ),
              ]),
              ...lines.value.map((l) =>
                h("g", [
                  h("line", {
                    x1: l.x1,
                    y1: l.y1,
                    x2: l.x2,
                    y2: l.y2,
                    class: { "explainer-sheet-fixed": l.fixed },
                    "marker-end": `url(#${tip})`,
                  }),
                  l.fixed ? h("text", { x: l.lx, y: l.ly, class: "explainer-sheet-dollar" }, "$") : undefined,
                ]),
              ),
            ],
          ),
        );
      }
      return h("div", { ref: wrapper, class: "explainer-sheet-scroll" }, children);
    };
  },
});

const commonProps = {
  /** The page's language, which the explainer gives the app's component as its prop lang. */
  lang: { type: String, default: "de" },
  /** The app's own texts by id, in the page's language, replacing built-in ones. */
  texts: { type: Object as PropType<Texts>, default: () => ({}) },
  /** Functions beyond the built-in ones. */
  functions: { type: Object as PropType<Functions>, default: () => ({}) },
};

/** A sheet to look at and to try out. */
export const Spreadsheet = defineComponent({
  name: "Spreadsheet",
  props: {
    cells: { type: Array as PropType<readonly CellDef[]>, required: true },
    /** The sheet's name, for a screen reader. */
    name: { type: String as PropType<string | undefined>, default: undefined },
    /** Whether the learner may change cells. */
    editable: { type: Boolean, default: false },
    /** A formula that a button copies into more cells. */
    copy: { type: Object as PropType<{ from: string; to: readonly string[] } | undefined>, default: undefined },
    /** The cell chosen at the start; the first formula without it. */
    start: { type: String as PropType<string | undefined>, default: undefined },
    ...commonProps,
  },
  setup(props) {
    const id = useId();
    const own = ref<Record<string, string>>({});
    const copied = ref(false);
    const first = () =>
      (
        props.start ??
        props.cells.find((d) => d.formula ?? d.formulaText)?.cell ??
        props.cells[0]?.cell ??
        "A1"
      ).toUpperCase();
    const selected = ref(first());
    const fresh = ref<string[]>([]);
    const say = () => sayer(props.lang, props.texts);
    const sheet = (): Sheet => {
      const s = build(props.cells, props.lang, {}, props.functions);
      for (const [cell, input] of Object.entries(own.value)) s[cell] = contentOf(input, props.lang, props.functions);
      const copy = props.copy;
      const source = copy ? s[copy.from.toUpperCase()] : undefined;
      if (copy && copied.value && source?.kind === "formula" && source.parsed.ok) {
        for (const to of copy.to.map((cell) => cell.toUpperCase())) {
          const [dc, dr] = offset(copy.from, to);
          if (!(to in own.value))
            s[to] = formulaContent(shift(source.parsed.node, dc, dr), props.lang, props.functions);
        }
      }
      return s;
    };
    const raw = (s: Sheet, cell: string) => {
      const content = s[cell];
      return content === undefined ? "" : content.kind === "formula" ? content.text : asText(content.value, props.lang);
    };
    const field = ref(raw(sheet(), selected.value));
    let shown: ShownCell[] = [];
    function select(cell: string): void {
      selected.value = cell;
      field.value = raw(sheet(), cell);
    }
    function apply(): void {
      const before = Object.fromEntries(shown.map((c) => [c.cell, c.text]));
      own.value = { ...own.value, [selected.value]: field.value };
      const s = sheet();
      const run = evaluator(s, props.lang, props.functions);
      fresh.value = Object.keys(before).filter(
        (cell) => cell !== selected.value && before[cell] !== asText(run.value(cell), props.lang),
      );
    }
    function copyNow(): void {
      copied.value = true;
      fresh.value = (props.copy?.to ?? []).map((cell) => cell.toUpperCase());
      select(fresh.value[0] ?? selected.value);
    }
    function reset(): void {
      own.value = {};
      copied.value = false;
      fresh.value = [];
      select(first());
    }
    return () => {
      const t = say();
      const s = sheet();
      const run = evaluator(s, props.lang, props.functions);
      const dims = size([
        ...Object.values(s).flatMap((c) => (c.kind === "formula" && c.parsed.ok ? sourcesOf(c.parsed.node) : [])),
        ...props.cells.map((d) => d.cell),
        ...(props.copy?.to ?? []),
        ...Object.keys(own.value),
      ]);
      shown = shownCells(s, run, props.lang, t, dims.columns, dims.rows);
      const arrows = arrowsOf(s, selected.value);
      const value = run.value(selected.value);
      const why = explanation(s[selected.value], value, props.lang, t, props.functions);
      const input = `${id}-input`;
      const changed = copied.value || Object.keys(own.value).length > 0;
      const to = (props.copy?.to ?? []).map((cell) => cell.toUpperCase());
      return h("div", { class: "explainer-sheet" }, [
        h(Grid, {
          columns: dims.columns,
          rows: dims.rows,
          cells: shown,
          selected: selected.value,
          fresh: fresh.value,
          arrows,
          name: props.name ?? t("sheet"),
          onSelect: select,
        }),
        legend(t, props.copy !== undefined || props.editable),
        props.editable
          ? h("p", { class: "explainer-sheet-field" }, [
              h("label", { for: input }, t("contents", { cell: selected.value })),
              h("input", {
                id: input,
                class: "explainer-sheet-input",
                type: "text",
                value: field.value,
                spellcheck: false,
                autocomplete: "off",
                autocapitalize: "off",
                onInput: (event: Event) => (field.value = (event.target as HTMLInputElement).value),
                onKeydown: (event: KeyboardEvent) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  apply();
                },
                onChange: apply,
              }),
            ])
          : h("p", { class: "explainer-sheet-field" }, [
              h("span", t("contents", { cell: selected.value })),
              " ",
              h("code", raw(s, selected.value) || "–"),
            ]),
        h("p", { class: "explainer-sheet-status", "aria-live": "polite" }, [
          t("shows", { cell: selected.value, value: asText(value, props.lang) || "–", type: t("type-" + value.type) }),
          why === "" ? undefined : h("span", { class: "explainer-sheet-reason" }, why),
        ]),
        arrows.length > 0 ? h("p", { class: "explainer-sheet-note" }, readsText(arrows, selected.value, t)) : undefined,
        props.copy !== undefined || (props.editable && changed)
          ? h("div", { class: "explainer-sheet-buttons" }, [
              props.copy === undefined
                ? undefined
                : h(
                    "button",
                    { type: "button", class: "explainer-sheet-button", disabled: copied.value, onClick: copyNow },
                    t("copy", { from: props.copy.from.toUpperCase(), to: range(to) }),
                  ),
              changed
                ? h("button", { type: "button", class: "explainer-sheet-button", onClick: reset }, t("reset"))
                : undefined,
            ])
          : undefined,
      ]);
    };
  },
});

/** The input of a spreadsheet exercise: the task's sheet and the formula of its target cell. */
export const SpreadsheetExercise = defineComponent({
  name: "SpreadsheetExercise",
  props: {
    /** The task, generate(seed, props) of the exercise's logic. */
    task: { type: Object as PropType<SpreadsheetTask>, required: true },
    /** Whether the explainer checked the answer the component has now. */
    checked: { type: Boolean, default: false },
    ...commonProps,
  },
  emits: { answer: (_answer: FormulaAnswer | undefined) => true },
  setup(props, { emit }) {
    const id = useId();
    const input = ref("");
    const selected = ref(props.task.target);
    return () => {
      const t = sayer(props.lang, props.texts);
      const task = props.task;
      const s = build(task.cells, props.lang, {}, props.functions);
      const parsed: Parsed = parse(input.value, props.lang, props.functions);
      // the copied cells only once checked: before, they would show whether the formula is right
      const targets = [task.target, ...(props.checked ? task.copyTo : [])];
      if (parsed.ok) {
        for (const cell of targets) {
          const [dc, dr] = offset(task.target, cell);
          s[cell] = formulaContent(shift(parsed.node, dc, dr), props.lang, props.functions);
        }
      } else if (input.value.trim() !== "") {
        // without "=" the sheet takes it as a value, as a spreadsheet does
        const text = input.value.trim();
        s[task.target] = text.startsWith("=") ? { kind: "formula", text, parsed } : contentOf(text, props.lang);
      }
      const run = evaluator(s, props.lang, props.functions);
      const dims = size([
        ...Object.values(s).flatMap((c) => (c.kind === "formula" && c.parsed.ok ? sourcesOf(c.parsed.node) : [])),
        ...task.cells.map((d) => d.cell),
        task.target,
        ...task.copyTo,
      ]);
      const cells = shownCells(s, run, props.lang, t, dims.columns, dims.rows);
      const arrows = arrowsOf(s, selected.value);
      const chosen = s[selected.value];
      const field = `${id}-formula`;
      const status = `${id}-status`;
      const value = run.value(task.target);
      const typed = input.value.trim() !== "";
      const why = !typed
        ? ""
        : explanation(
            parsed.ok ? s[task.target] : { kind: "formula", text: "", parsed },
            value,
            props.lang,
            t,
            props.functions,
          );
      return h("div", { class: ["explainer-sheet", "explainer-sheet-exercise"], "data-target": task.target }, [
        h("p", task.task),
        h(Grid, {
          columns: dims.columns,
          rows: dims.rows,
          cells,
          selected: selected.value,
          marked: [task.target, ...task.copyTo],
          arrows,
          name: t("sheet"),
          onSelect: (cell: string) => (selected.value = cell),
        }),
        legend(t, false),
        chosen?.kind === "formula" && selected.value !== task.target
          ? h("p", { class: "explainer-sheet-note" }, [
              t("contents", { cell: selected.value }),
              " ",
              h("code", chosen.text),
            ])
          : undefined,
        arrows.length > 0 ? h("p", { class: "explainer-sheet-note" }, readsText(arrows, selected.value, t)) : undefined,
        task.copyTo.length > 0
          ? h(
              "p",
              { class: "explainer-sheet-note" },
              t("copied-to", { cell: task.target, from: task.copyTo[0] ?? "", to: task.copyTo.at(-1) ?? "" }),
            )
          : undefined,
        h("p", { class: "explainer-sheet-field" }, [
          h("label", { for: field }, t("formula-for", { cell: task.target })),
          h("input", {
            id: field,
            class: ["explainer-sheet-input", { "explainer-sheet-checked": props.checked }],
            type: "text",
            value: input.value,
            spellcheck: false,
            autocomplete: "off",
            autocapitalize: "off",
            "aria-describedby": status,
            onInput: (event: Event) => {
              input.value = (event.target as HTMLInputElement).value;
              const formula = input.value.trim();
              emit("answer", formula === "" ? undefined : { formula, lang: props.lang });
            },
          }),
        ]),
        h("p", { id: status, class: "explainer-sheet-status", "aria-live": "polite" }, [
          typed
            ? t("shows", { cell: task.target, value: asText(value, props.lang) || "–", type: t("type-" + value.type) })
            : "",
          why === "" ? undefined : h("span", { class: "explainer-sheet-reason" }, why),
        ]),
      ]);
    };
  },
});

// ---------- the data flow ----------

/** A box of a data flow view. */
export interface Box {
  id: string;
  x: number;
  y: number;
  title: string;
  line2: string;
  line3: string;
  kind: "value" | "formula" | "step" | "cell";
}

/** A view of a data flow: its boxes, its arrows from box to box, and its size. */
export interface FlowView {
  boxes: Box[];
  arrows: { from: string; to: string }[];
  width: number;
  height: number;
}

export const BOX_WIDTH = 76;
export const BOX_HEIGHT = 54;
const GAP_X = 10;
const GAP_Y = 34;

/** Rows of ids side by side, each row centred. */
function layout(rows: string[][]) {
  const width = Math.max(1, ...rows.map((r) => r.length)) * (BOX_WIDTH + GAP_X) - GAP_X;
  const at = new Map<string, { x: number; y: number }>();
  rows.forEach((r, i) => {
    const w = r.length * (BOX_WIDTH + GAP_X) - GAP_X;
    r.forEach((id, j) => at.set(id, { x: (width - w) / 2 + j * (BOX_WIDTH + GAP_X), y: i * (BOX_HEIGHT + GAP_Y) }));
  });
  return { at, width, height: rows.length * (BOX_HEIGHT + GAP_Y) - GAP_Y };
}

/**
 * The view per cell: a box per cell (`show`, else every cell with a number, a Boolean value or a formula), fixed
 * values at the top, each formula a row below the highest cell it reads; arrows from the cells it reads.
 */
export function cellView(
  defs: readonly CellDef[],
  lang: string,
  names: readonly { cell: string; text: string }[] = [],
  show?: readonly string[],
  functions: Functions = {},
): FlowView {
  const sheet = build(defs, lang, {}, functions);
  const run = evaluator(sheet, lang, functions);
  const cells = (show ?? defs.filter((d) => d.text === undefined).map((d) => d.cell)).map((c) => c.toUpperCase());
  const levels = new Map<string, number>();
  const level = (cell: string, depth = 0): number => {
    const known = levels.get(cell);
    if (known !== undefined) return known;
    const content = sheet[cell];
    let result = 0;
    if (depth <= 50 && content?.kind === "formula" && content.parsed.ok) {
      const read = sourcesOf(content.parsed.node).filter((x) => cells.includes(x));
      result = read.length ? Math.max(...read.map((x) => level(x, depth + 1))) + 1 : 1;
    }
    levels.set(cell, result);
    return result;
  };
  const rows: string[][] = [];
  for (const cell of cells) (rows[level(cell)] ??= []).push(cell);
  const { at, width, height } = layout(rows.filter((r) => r !== undefined));
  const boxes = cells.map((cell): Box => {
    const content = sheet[cell];
    const p = at.get(cell) ?? { x: 0, y: 0 };
    const formula = content?.kind === "formula";
    return {
      id: cell,
      ...p,
      title: cell,
      line2: names.find((n) => n.cell.toUpperCase() === cell)?.text ?? "",
      line3: formula && content.text.length <= 11 ? content.text : asText(run.value(cell), lang),
      kind: formula ? "formula" : "value",
    };
  });
  const arrows = cells.flatMap((cell) => {
    const content = sheet[cell];
    if (content?.kind !== "formula" || !content.parsed.ok) return [];
    return sourcesOf(content.parsed.node)
      .filter((from) => cells.includes(from))
      .map((from) => ({ from, to: cell }));
  });
  return { boxes, arrows, width, height };
}

/** The view per step: the formula of `cell` as a tree, the values and cells at the top, its result at the bottom. */
export function operationView(
  defs: readonly CellDef[],
  lang: string,
  cell: string,
  result: string,
  functions: Functions = {},
): FlowView {
  const sheet = build(defs, lang, {}, functions);
  const content = sheet[cell.toUpperCase()];
  if (content?.kind !== "formula" || !content.parsed.ok) return { boxes: [], arrows: [], width: 0, height: 0 };
  const names = notation(lang, functions).names;
  const valueOf = (k: Node) =>
    asText(evaluator({ ...sheet, "#": formulaContent(k, lang, functions) }, lang, functions).value("#"), lang);
  type Part = { id: string; node: Node; parts: Part[]; height: number };
  let count = 0;
  const tree = (k: Node): Part => {
    if (k.kind === "group") return tree(k.inner);
    const parts =
      k.kind === "op"
        ? [tree(k.left), tree(k.right)]
        : k.kind === "call"
          ? k.args.map(tree)
          : k.kind === "negate"
            ? [tree(k.operand)]
            : [];
    return {
      id: "t" + count++,
      node: k,
      parts,
      height: parts.length ? Math.max(...parts.map((p) => p.height)) + 1 : 0,
    };
  };
  const root = tree(content.parsed.node);
  const all: Part[] = [];
  const collect = (p: Part) => {
    p.parts.forEach(collect);
    all.push(p);
  };
  collect(root);
  // the leaves in the top row, each step a row below its highest part
  const rowOf = new Map<string, number>();
  const place = (p: Part, r: number) => {
    rowOf.set(p.id, r);
    for (const q of p.parts) place(q, q.parts.length ? q.height : r - 1);
  };
  place(root, root.height);
  const leaves: Part[] = [];
  const leavesOf = (p: Part): void => (p.parts.length ? p.parts.forEach(leavesOf) : void leaves.push(p));
  leavesOf(root);
  // in each row in the order of the formula, left to right
  const rank = (p: Part): number => (p.parts.length ? Math.min(...p.parts.map(rank)) : leaves.indexOf(p));
  const rows: string[][] = [];
  for (const p of [...all].sort((a, b) => rank(a) - rank(b))) (rows[rowOf.get(p.id) ?? 0] ??= []).push(p.id);
  rows.push(["="]);
  const { at, width, height } = layout(Array.from(rows, (r) => r ?? []));
  const run = evaluator(sheet, lang, functions);
  const step = (k: Node) =>
    k.kind === "op" ? k.op : k.kind === "call" ? (names[k.name] ?? k.name) : k.kind === "negate" ? "−" : "";
  const boxes = all.map((p): Box => {
    const leaf = p.parts.length === 0;
    const k = p.node;
    const reference = k.kind === "ref" || k.kind === "range";
    return {
      id: p.id,
      ...(at.get(p.id) ?? { x: 0, y: 0 }),
      title: leaf
        ? k.kind === "ref"
          ? refText(k.ref)
          : k.kind === "range"
            ? refText(k.from) + ":" + refText(k.to)
            : valueOf(k)
        : step(k),
      line2: "",
      line3:
        k.kind === "range"
          ? sourcesOf(k)
              .map((c) => asText(run.value(c), lang))
              .join(" ")
          : leaf && k.kind === "ref"
            ? valueOf(k)
            : leaf
              ? ""
              : valueOf(k),
      kind: leaf ? (reference ? "cell" : "value") : "step",
    };
  });
  boxes.push({
    id: "=",
    ...(at.get("=") ?? { x: 0, y: 0 }),
    title: cell.toUpperCase(),
    line2: result,
    line3: valueOf(root.node),
    kind: "formula",
  });
  const arrows = all.flatMap((p) => p.parts.map((q) => ({ from: q.id, to: p.id })));
  arrows.push({ from: root.id, to: "=" });
  return { boxes, arrows, width, height };
}

/** The arrows of a view as text, for a screen reader: "B2, C2 → D2". */
export function arrowText(view: FlowView): string[] {
  const name = (id: string) => {
    const box = view.boxes.find((b) => b.id === id);
    return box ? `${box.title}${box.line3 && box.kind === "step" ? ` (${box.line3})` : ""}` : id;
  };
  return [...new Set(view.arrows.map((a) => a.to))].map(
    (to) =>
      `${view.arrows
        .filter((a) => a.to === to)
        .map((a) => name(a.from))
        .join(", ")} → ${name(to)}`,
  );
}

/** The data flow of a sheet's cells, and with `expand` the steps of one cell's formula. */
export const SpreadsheetFlow = defineComponent({
  name: "SpreadsheetFlow",
  props: {
    cells: { type: Array as PropType<readonly CellDef[]>, required: true },
    /** Short names of cells for their boxes. */
    names: { type: Array as PropType<readonly { cell: string; text: string }[]>, default: () => [] },
    /** The cells the view shows; every cell but the texts without it. */
    show: { type: Array as PropType<readonly string[] | undefined>, default: undefined },
    /** The cell whose formula a second view shows step by step. */
    expand: { type: String as PropType<string | undefined>, default: undefined },
    /** The name of the view per cell, its caption. */
    name: { type: String as PropType<string | undefined>, default: undefined },
    /** The name of the view per step. */
    nameSteps: { type: String as PropType<string | undefined>, default: undefined },
    /** The word in the result's box of the view per step. */
    result: { type: String as PropType<string | undefined>, default: undefined },
    ...commonProps,
  },
  setup(props) {
    const id = useId();
    return () => {
      const t = sayer(props.lang, props.texts);
      const views: { view: FlowView; name: string }[] = [
        {
          view: cellView(props.cells, props.lang, props.names, props.show, props.functions),
          name: props.name ?? t("flow"),
        },
      ];
      if (props.expand !== undefined) {
        views.push({
          view: operationView(props.cells, props.lang, props.expand, props.result ?? t("result"), props.functions),
          name: props.nameSteps ?? t("steps"),
        });
      }
      const path = (view: FlowView, from: string, to: string) => {
        const a = view.boxes.find((b) => b.id === from);
        const z = view.boxes.find((b) => b.id === to);
        if (!a || !z) return "";
        const [x1, y1, x2, y2] = [a.x + BOX_WIDTH / 2, a.y + BOX_HEIGHT, z.x + BOX_WIDTH / 2, z.y - 3];
        const m = (y1 + y2) / 2;
        return `M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
      };
      return h(
        "div",
        { class: "explainer-sheet-flow" },
        views.map(({ view, name }, i) => {
          const marker = `${id}-tip-${i}`;
          const caption = `${id}-caption-${i}`;
          const text = arrowText(view);
          return h("figure", { "aria-labelledby": caption }, [
            h(
              "svg",
              {
                viewBox: `-4 -4 ${view.width + 8} ${view.height + 8}`,
                style: { maxWidth: `${(view.width + 8) * 1.25}px` },
                "aria-hidden": "true",
              },
              [
                h("defs", [
                  h(
                    "marker",
                    {
                      id: marker,
                      viewBox: "0 0 10 10",
                      refX: 9,
                      refY: 5,
                      markerWidth: 6,
                      markerHeight: 6,
                      orient: "auto",
                    },
                    [h("path", { d: "M0 0 L10 5 L0 10 z", class: "explainer-sheet-tip" })],
                  ),
                ]),
                ...view.arrows.map((a) =>
                  h("path", {
                    d: path(view, a.from, a.to),
                    class: "explainer-sheet-line",
                    "marker-end": `url(#${marker})`,
                  }),
                ),
                ...view.boxes.map((b) =>
                  h("g", { class: ["explainer-sheet-box", `explainer-sheet-box-${b.kind}`] }, [
                    h("rect", { x: b.x, y: b.y, width: BOX_WIDTH, height: BOX_HEIGHT, rx: 6 }),
                    h("text", { x: b.x + BOX_WIDTH / 2, y: b.y + 16, class: "explainer-sheet-box-title" }, b.title),
                    h("text", { x: b.x + BOX_WIDTH / 2, y: b.y + 31 }, b.line2),
                    h("text", { x: b.x + BOX_WIDTH / 2, y: b.y + 46 }, b.line3),
                  ]),
                ),
              ],
            ),
            h("figcaption", { id: caption }, name),
            // the arrows as text: for a screen reader, and for anyone who reads rather than follows lines
            h(
              "ul",
              { class: "explainer-sheet-flow-text" },
              text.map((line) => h("li", line)),
            ),
          ]);
        }),
      );
    };
  },
});
