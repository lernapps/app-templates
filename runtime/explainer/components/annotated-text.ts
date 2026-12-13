// The annotated text building block in the browser (@lernapps/app-templates/explainer/components/annotated-text,
// dec-annotated-text): Vue components that an app's own component wraps, with their texts in German and English (every
// other language gets the English ones; the prop texts replaces any by its id, annotated-text-texts.ts).
//
// - AnnotatedText: a long text to read. Its lines keep the edition's line breaks and are numbered (every `numberEvery`
//   lines, by default 5), so "Z. 12" is the same on every screen; a long line wraps with a hanging indent. The learner
//   selects words (mouse, finger, or with the keyboard: arrow keys, Shift to extend) and marks them as one of the
//   categories the content names, each with its own underline and a short label besides its colour. A mark may carry
//   a note, a memory aid for the learner. With an `id` the marks, the notes and the line the learner reached stay on
//   the device (@lernapps/tooling/storage), per text; nothing leaves it. A list of the marks with their lines, and a
//   button that copies them as text, come below the text.
// - AnnotatedTextExercise: the input of a marking exercise (annotated-text-logic.ts). The same reading and marking with
//   one category, no notes and nothing kept; it emits answer with the marks as first and last word (MarkAnswer),
//   undefined while there are none. The explainer draws "Prüfen" and the feedback.
// Controls sit in a bar at the bottom of the screen, so that the learner need not scroll back to the top to mark.
import {
  computed,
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
import { createStorage } from "@lernapps/tooling/storage";
import {
  addMark,
  copyText,
  excerpt,
  isMarkList,
  NOTE_LIMIT,
  parseText,
  where,
  type Mark,
  type Span,
} from "./annotated-text-model.ts";
import type { MarkAnswer } from "./annotated-text-logic.ts";
import { textIn, type Texts } from "./annotated-text-texts.ts";

export type { Mark, Span } from "./annotated-text-model.ts";
export type { MarkAnswer } from "./annotated-text-logic.ts";
export type { Texts } from "./annotated-text-texts.ts";

/** A category of the text: the id its marks keep, and the name the buttons show. */
export interface Category {
  id: string;
  name: string;
}

/** How many looks of a category there are (underline and colour); more categories repeat them. */
const LOOKS = 5;

/** A short label for each name, as short as it can be and still differ: "Fi", "Ge", "Na". */
function labels(names: readonly string[]): string[] {
  return names.map((name, i) => {
    for (let n = 2; n < name.length; n++) {
      const label = name.slice(0, n);
      if (names.every((other, j) => j === i || !other.startsWith(label))) return label;
    }
    return name.slice(0, 2) || String(i + 1);
  });
}

interface Fixed {
  texts?: Texts | readonly { id: string; text: string }[];
}

const asTexts = (given: Fixed["texts"]): Texts =>
  given === undefined
    ? {}
    : Array.isArray(given)
      ? Object.fromEntries((given as readonly { id: string; text: string }[]).map((one) => [one.id, one.text]))
      : (given as Texts);

/** The stored state of a text: its marks and the line the learner reached. */
interface Saved {
  marks: Mark[];
  line?: number;
}

const Core = defineComponent({
  name: "AnnotatedTextCore",
  props: {
    text: { type: String, required: true },
    categories: { type: Array as PropType<readonly Category[]>, required: true },
    exercise: { type: Boolean, default: false },
    id: { type: String, default: "" },
    name: { type: String, default: "" },
    task: { type: String, default: "" },
    credit: { type: String, default: "" },
    numberEvery: { type: Number, default: 5 },
    lang: { type: String, default: "de" },
    texts: { type: [Object, Array] as PropType<Fixed["texts"]>, default: undefined },
  },
  emits: ["answer"],
  setup(props, { emit }) {
    const uid = useId();
    const own = computed(() => asTexts(props.texts));
    const t = (id: string, values?: Record<string, string>) => textIn(props.lang, id, values, own.value);
    const model = computed(() => parseText(props.text));
    const abbreviations = computed(() => labels(props.categories.map((category) => category.name)));
    const looks = computed(() => new Map(props.categories.map((category, i) => [category.id, i])));
    const names = computed(() => Object.fromEntries(props.categories.map((category) => [category.id, category.name])));

    const marks = ref<Mark[]>([]);
    const active = ref(props.categories[0]?.id ?? "");
    /** The words selected with the pointer, or with the keyboard (then `keys` holds the anchor too). */
    const selection = ref<Span | undefined>();
    const keys = ref<{ anchor: number; head: number } | undefined>();
    const editing = ref<number | undefined>();
    const draft = ref("");
    const status = ref("");
    const copied = ref(false);
    const copyShown = ref("");
    const resume = ref<number | undefined>();
    const root = ref<HTMLElement | null>(null);
    const storage = ref<ReturnType<typeof createStorage> | undefined>();
    const key = computed(() => (props.exercise || props.id === "" ? undefined : `text-${props.id}`));
    let reached = 1;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const save = () => {
      const name = key.value;
      if (storage.value === undefined || name === undefined) return;
      if (marks.value.length === 0 && reached <= 1) storage.value.remove(name);
      else storage.value.save(name, { marks: marks.value, line: reached } satisfies Saved);
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(save, 400);
    };

    watch(
      marks,
      (list) => {
        if (props.exercise) {
          emit("answer", list.length === 0 ? undefined : (list.map(({ from, to }) => ({ from, to })) as MarkAnswer));
        } else later();
      },
      { deep: true },
    );

    /** The line at the top of the screen, the one the learner reached. */
    function topLine(): number | undefined {
      const box = root.value;
      if (box === null) return undefined;
      const area = box.getBoundingClientRect();
      if (area.bottom < 0 || area.top > window.innerHeight) return undefined;
      for (const line of box.querySelectorAll<HTMLElement>(".at-line")) {
        if (line.getBoundingClientRect().bottom > 64) return Number(line.dataset["line"]);
      }
      return undefined;
    }
    const onScroll = () => {
      const line = topLine();
      if (line === undefined || line === reached) return;
      reached = line;
      later();
    };

    onMounted(() => {
      const holder = document.querySelector<HTMLElement>("main.explainer[data-storage]");
      if (key.value !== undefined && holder?.dataset["storage"]) {
        storage.value = createStorage(holder.dataset["storage"]);
        const found = storage.value.load(key.value, (value): value is Saved => {
          const saved = value as Saved | null;
          return (
            typeof saved === "object" &&
            saved !== null &&
            isMarkList(
              saved.marks,
              model.value.words.length,
              props.categories.map((category) => category.id),
            ) &&
            (saved.line === undefined || Number.isInteger(saved.line))
          );
        });
        if (found !== undefined) {
          marks.value = found.marks;
          if (found.line !== undefined && found.line > 2 && found.line <= model.value.lines.length) {
            resume.value = found.line;
          }
        }
      }
      document.addEventListener("selectionchange", fromPointer);
      window.addEventListener("scroll", onScroll, { passive: true });
    });
    onBeforeUnmount(() => {
      document.removeEventListener("selectionchange", fromPointer);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
      if (!props.exercise) save();
    });

    const wordElements = () => [...(root.value?.querySelectorAll<HTMLElement>(".at-w") ?? [])];

    /** The words the pointer selected, snapped to whole words. */
    function fromPointer() {
      const picked = window.getSelection();
      if (!picked || picked.rangeCount === 0 || picked.isCollapsed || root.value === null) return;
      const range = picked.getRangeAt(0);
      if (!root.value.contains(range.commonAncestorContainer)) return;
      let from = Infinity;
      let to = -1;
      for (const element of wordElements()) {
        if (!range.intersectsNode(element)) continue;
        const text = element.firstChild;
        if (range.endContainer === text && range.endOffset === 0) continue;
        if (range.startContainer === text && range.startOffset === (text?.textContent?.length ?? 0)) continue;
        const i = Number(element.dataset["i"]);
        from = Math.min(from, i);
        to = Math.max(to, i);
      }
      if (to < 0) return;
      keys.value = undefined;
      selection.value = { from, to };
      status.value = t("selected", {
        where: where(model.value, { from, to }, props.lang, own.value),
        text: excerpt(model.value, { from, to }),
      });
    }

    const clearSelection = () => {
      selection.value = undefined;
      keys.value = undefined;
      window.getSelection()?.removeAllRanges();
      status.value = "";
    };

    function mark(category: string, keepCursor = false) {
      const span = selection.value;
      if (span === undefined) return;
      const cursor = keys.value?.head;
      marks.value = addMark(marks.value, span, category);
      status.value = t("marked", {
        where: where(model.value, span, props.lang, own.value),
        category: names.value[category] ?? category,
        text: excerpt(model.value, span),
      });
      clearSelection();
      // the keyboard's cursor stays where it was, to delete the mark or open its note
      if (keepCursor && cursor !== undefined) keys.value = { anchor: cursor, head: cursor };
      editing.value = undefined;
    }

    function choose(category: string) {
      active.value = category;
      if (selection.value !== undefined) mark(category);
    }

    function edit(index: number | undefined) {
      editing.value = index;
      draft.value = index === undefined ? "" : (marks.value[index]?.note ?? "");
    }
    const markAt = (word: number) => marks.value.findIndex((one) => word >= one.from && word <= one.to);
    const removeMark = (index: number) => {
      marks.value = marks.value.filter((_, i) => i !== index);
      edit(undefined);
    };
    function saveNote() {
      const index = editing.value;
      const current = index === undefined ? undefined : marks.value[index];
      if (index === undefined || current === undefined) return;
      const note = draft.value.trim().slice(0, NOTE_LIMIT);
      marks.value = marks.value.map((one, i) => {
        if (i !== index) return one;
        const { note: _old, ...rest } = one;
        return note === "" ? rest : { ...rest, note };
      });
      edit(undefined);
    }

    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>(".at-w");
      if (element === null || (window.getSelection()?.toString() ?? "") !== "") return;
      const index = markAt(Number(element.dataset["i"]));
      if (index >= 0) edit(index);
    }

    /** The keyboard: arrow keys move a word cursor, Shift extends, a digit or Enter marks, Delete removes, N opens the note. */
    function onKey(event: KeyboardEvent) {
      const words = model.value.words;
      const lines = model.value.lines;
      const head = keys.value?.head ?? selection.value?.to ?? -1;
      const move = (to: number) => {
        const next = Math.max(0, Math.min(words.length - 1, to));
        const anchor = event.shiftKey ? (keys.value?.anchor ?? (head < 0 ? next : head)) : next;
        keys.value = { anchor, head: next };
        selection.value = { from: Math.min(anchor, next), to: Math.max(anchor, next) };
        window.getSelection()?.removeAllRanges();
        status.value = t("selected", {
          where: where(model.value, selection.value, props.lang, own.value),
          text: excerpt(model.value, selection.value),
        });
        void nextTick(() => root.value?.querySelector(`.at-w[data-i="${next}"]`)?.scrollIntoView({ block: "nearest" }));
      };
      const line = (offset: number) => {
        const current = lines[(words[Math.max(head, 0)]?.line ?? 1) - 1];
        const target = lines[(current?.number ?? 1) - 1 + offset];
        if (current === undefined || target === undefined) return;
        move(Math.min(target.last, target.first + Math.max(head, 0) - current.first));
      };
      switch (event.key) {
        case "ArrowRight":
          move(head + 1);
          break;
        case "ArrowLeft":
          move(head < 0 ? 0 : head - 1);
          break;
        case "ArrowDown":
          line(1);
          break;
        case "ArrowUp":
          line(-1);
          break;
        case "Escape":
          clearSelection();
          return;
        case "Enter":
          if (selection.value === undefined) return;
          mark(active.value, true);
          break;
        case "Delete":
        case "Backspace": {
          const index = markAt(head);
          if (index < 0) return;
          removeMark(index);
          break;
        }
        case "n":
        case "N": {
          const index = markAt(head);
          if (props.exercise || index < 0 || event.ctrlKey || event.metaKey) return;
          edit(index);
          break;
        }
        default: {
          const number = Number(event.key);
          const category = props.categories[number - 1];
          if (!Number.isInteger(number) || category === undefined || selection.value === undefined) return;
          active.value = category.id;
          mark(category.id, true);
        }
      }
      event.preventDefault();
    }

    async function copy() {
      const text = copyText(model.value, marks.value, names.value, props.lang, own.value) || t("copy-empty");
      copyShown.value = text;
      try {
        await navigator.clipboard.writeText(text);
        copied.value = true;
      } catch {
        copied.value = false;
      }
    }

    function jump(line: number | undefined) {
      resume.value = undefined;
      if (line === undefined) return;
      root.value
        ?.querySelector(`.at-line[data-line="${line}"]`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
    }

    const place = (span: Span) => where(model.value, span, props.lang, own.value);
    const swatch = (id: string, children: (VNode | string)[]) =>
      h("span", { class: ["at-sw", `at-look-${(looks.value.get(id) ?? 0) % LOOKS}`] }, children);

    function line(index: number): VNode {
      const row = model.value.lines[index];
      if (row === undefined) return h("span");
      const children: (VNode | string | null)[] = [];
      for (let i = row.first; i <= row.last; i++) {
        const word = model.value.words[i];
        if (word === undefined) continue;
        const owner = markAt(i);
        const one = owner < 0 ? undefined : marks.value[owner];
        const inside = selection.value !== undefined && i >= selection.value.from && i <= selection.value.to;
        const classes = ["at-w"];
        const inner: (VNode | string)[] = [word.text];
        if (one !== undefined) {
          classes.push("at-m", `at-look-${(looks.value.get(one.category) ?? 0) % LOOKS}`);
          const label = names.value[one.category] ?? one.category;
          if (i === one.to) {
            classes.push("at-end");
            if (one.note !== undefined) classes.push("at-has-note");
            inner.push(h("span", { class: "at-sr" }, ` (${t("mark-end", { category: label })})`));
          }
        }
        if (keys.value !== undefined && inside) classes.push("at-sel");
        if (keys.value?.head === i) classes.push("at-cur");
        // the word's text node comes first in its span: the pointer's selection is snapped by it
        children.push(
          h(
            "span",
            {
              class: classes,
              "data-i": i,
              ...(one !== undefined && i === one.to
                ? { "data-label": abbreviations.value[looks.value.get(one.category) ?? 0] ?? "" }
                : {}),
            },
            inner,
          ),
        );
        if (i < row.last) children.push(" ");
      }
      const shown = row.number === 1 || (props.numberEvery > 0 && row.number % props.numberEvery === 0);
      return h("div", { class: ["at-line", row.stanza ? "at-stanza" : ""], "data-line": row.number, key: row.number }, [
        h("span", { class: "at-n", "aria-hidden": "true" }, shown ? String(row.number) : ""),
        h("span", { class: "at-t" }, children),
      ]);
    }

    function dock(): VNode {
      const index = editing.value;
      const current = index === undefined ? undefined : marks.value[index];
      const parts: VNode[] = [];
      if (current !== undefined && index !== undefined) {
        const box: (VNode | string)[] = [
          h(
            "strong",
            { class: "at-title" },
            t("note-title", { where: place(current), category: names.value[current.category] ?? current.category }),
          ),
          h("span", { class: "at-quote" }, `„${excerpt(model.value, current, 12)}“`),
        ];
        if (!props.exercise) {
          box.push(
            h("label", { class: "at-sr", for: `${uid}-note` }, t("note-label")),
            h("textarea", {
              id: `${uid}-note`,
              class: "at-note",
              maxlength: NOTE_LIMIT,
              placeholder: t("note-placeholder"),
              value: draft.value,
              onInput: (event: Event) => (draft.value = (event.target as HTMLTextAreaElement).value),
            }),
            h("span", { class: "at-count" }, `${draft.value.length} / ${NOTE_LIMIT}`),
            h("button", { type: "button", class: "at-button at-primary", onClick: saveNote }, t("note-save")),
          );
        }
        box.push(
          h("button", { type: "button", class: "at-button", onClick: () => removeMark(index) }, t("mark-delete")),
        );
        parts.push(h("div", { class: "at-edit" }, box));
      }
      const selected = selection.value;
      const buttons = props.categories.map((category, i) =>
        h(
          "button",
          {
            type: "button",
            class: ["at-tool", active.value === category.id ? "at-active" : ""],
            "aria-pressed": String(active.value === category.id),
            onClick: () => choose(category.id),
          },
          [
            swatch(category.id, [category.name]),
            h("span", { class: "at-label", "aria-hidden": "true" }, abbreviations.value[i] ?? ""),
          ],
        ),
      );
      parts.push(
        h("div", { class: "at-row", role: "group", "aria-label": t("categories") }, [
          h(
            "span",
            { class: "at-info" },
            selected === undefined
              ? props.exercise
                ? t("hint-exercise", { category: props.categories[0]?.name ?? "" })
                : t("hint")
              : t("selected", { where: place(selected), text: excerpt(model.value, selected) }),
          ),
          ...buttons,
          selected === undefined
            ? null
            : h("button", { type: "button", class: "at-button", onClick: clearSelection }, t("selection-cancel")),
        ]),
      );
      return h("div", { class: "at-dock" }, parts);
    }

    function below(): VNode[] {
      const list = marks.value.map((one, i) =>
        h("li", { key: i }, [
          h("span", { class: "at-ref" }, place(one)),
          swatch(one.category, [names.value[one.category] ?? one.category]),
          h("button", { type: "button", class: "at-button at-link", onClick: () => edit(i) }, [
            `„${excerpt(model.value, one, 10)}“`,
            one.note === undefined ? null : " ✎",
          ]),
        ]),
      );
      if (props.exercise) {
        return marks.value.length === 0
          ? []
          : [
              h("p", { class: "at-count" }, [
                t("marks-count", { count: String(marks.value.length) }),
                " ",
                h(
                  "button",
                  { type: "button", class: "at-button", onClick: () => (marks.value = []) },
                  t("marks-clear"),
                ),
              ]),
            ];
      }
      return [
        h("section", { class: "at-marks", "aria-labelledby": `${uid}-marks` }, [
          h("p", { id: `${uid}-marks`, class: "at-heading" }, t("marks-title")),
          list.length === 0 ? h("p", t("marks-none")) : h("ul", list),
          h("div", { class: "at-actions" }, [
            h(
              "button",
              { type: "button", class: "at-button", onClick: () => void copy() },
              copied.value ? t("copied") : t("copy"),
            ),
            marks.value.length === 0
              ? null
              : h(
                  "button",
                  { type: "button", class: "at-button", onClick: () => (marks.value = []) },
                  t("marks-clear"),
                ),
          ]),
          copyShown.value === ""
            ? null
            : h("pre", { class: "at-copy", "aria-label": t("copy-title") }, copyShown.value),
          storage.value === undefined ? null : h("p", { class: "at-hint" }, t("storage-note")),
        ]),
      ];
    }

    return () =>
      h("div", { class: ["annotated-text", props.exercise ? "at-exercise" : ""] }, [
        props.task === "" ? null : h("p", { class: "at-task" }, props.task),
        resume.value === undefined
          ? null
          : h("div", { class: "at-resume" }, [
              h("span", t("resume-where", { line: String(resume.value) })),
              h(
                "button",
                { type: "button", class: "at-button at-primary", onClick: () => jump(resume.value) },
                t("resume-go"),
              ),
              h("button", { type: "button", class: "at-button", onClick: () => jump(undefined) }, t("resume-no")),
            ]),
        h(
          "div",
          {
            ref: root,
            class: "at-text",
            tabindex: 0,
            role: "group",
            "aria-label": props.name === "" ? t("region") : props.name,
            "aria-describedby": `${uid}-keys`,
            onKeydown: onKey,
            onClick,
          },
          model.value.lines.map((_, i) => line(i)),
        ),
        props.credit === "" ? null : h("p", { class: "at-credit" }, props.credit),
        h("p", { id: `${uid}-keys`, class: "at-hint" }, t("hint-keys")),
        h("p", { class: "at-sr", "aria-live": "polite" }, status.value),
        ...below(),
        dock(),
      ]);
  },
});

/** The props every component of the building block takes. */
const shared = {
  text: { type: String, required: true },
  lang: { type: String, default: "de" },
  numberEvery: { type: Number, default: 5 },
  name: { type: String, default: "" },
  /** Where the text comes from and under which licence, one line below the text. */
  credit: { type: String, default: "" },
  texts: { type: [Object, Array] as PropType<Fixed["texts"]>, default: undefined },
} as const;

/** A text to read, mark and note; `id` makes the device keep the marks, the notes and the line reached. */
export const AnnotatedText = defineComponent({
  name: "AnnotatedText",
  props: {
    ...shared,
    categories: { type: Array as PropType<readonly Category[]>, required: true },
    id: { type: String, default: "" },
  },
  setup(props) {
    return () => h(Core, { ...props, exercise: false });
  },
});

/** The input of a marking exercise: it marks with `category`, emits answer, and keeps nothing. */
export const AnnotatedTextExercise = defineComponent({
  name: "AnnotatedTextExercise",
  props: {
    ...shared,
    /** What the learner marks, as the button names it. */
    category: { type: String, required: true },
    /** The task above the text. */
    task: { type: String, default: "" },
    /** Whether the explainer checked the answer the component has now. */
    checked: { type: Boolean, default: false },
  },
  emits: ["answer"],
  setup(props, { emit }) {
    return () =>
      h(Core, {
        text: props.text,
        lang: props.lang,
        numberEvery: props.numberEvery,
        name: props.name,
        credit: props.credit,
        texts: props.texts,
        task: props.task,
        exercise: true,
        categories: [{ id: "marked", name: props.category }],
        onAnswer: (answer: MarkAnswer | undefined) => emit("answer", answer),
      });
  },
});
