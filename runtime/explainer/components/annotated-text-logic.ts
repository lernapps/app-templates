// The logic of a marking exercise (@lernapps/app-templates/explainer/components/annotated-text-logic, dec-annotated-text):
// the functions of the exercise contract (exercise.ts), synchronous and pure, for a component whose block gives a text
// and tasks, each asking the learner to mark passages:
//
//   import { markingExercise } from "@lernapps/app-templates/explainer/components/annotated-text-logic";
//   export const { generate, check, solution, wrong, reason, describe, about, unanswered } = markingExercise(["de", "en"]);
//
// A task lists the passages as quotations from the text; the build fails where one is missing from the text or occurs
// twice. The answer is the learner's marks, each a first and a last word (MarkAnswer), as AnnotatedTextExercise
// (annotated-text.ts) emits it. An answer is right when each passage is marked by a mark that shares at least `share` of
// the words with it (of the passage, and of the mark, so that marking everything does not pass), and at most `extra`
// marks fit no passage. "Prüfen" says how many passages were found and where the missing ones are, roughly, in the lines
// of their stanza, never the passage itself.
import {
  escapeMarkdown,
  excerpt,
  findQuote,
  keysOf,
  length,
  markdownOf,
  overlap,
  parseText,
  stretch,
  where,
  type Span,
} from "./annotated-text-model.ts";
import { textIn, type Texts } from "./annotated-text-texts.ts";

export type { Span } from "./annotated-text-model.ts";

/** A task of a marking exercise, as its block gives it. */
export interface MarkingTaskProps {
  /** The task as it stands above the text, a learner text. */
  task: string;
  /** What the learner marks, as the button names it, a learner text. */
  category: string;
  /** The passages as quotations from the text, each as it stands there; punctuation at its ends does not matter. */
  passages: readonly string[];
  /** The share of the words a mark must have in common with a passage (0 to 1); 0.6 when not given. */
  share?: number;
  /** How many marks may fit no passage; none when not given. */
  extra?: number;
}

/** The props of a marking exercise component that its logic reads. */
export interface MarkingProps {
  /** The text, one line of it for each line of the edition; a blank line ends a stanza. */
  text: string;
  tasks: readonly MarkingTaskProps[];
  /** The app's own texts, in the page's language, replacing built-in ones: by id, or as a list of { id, text }. */
  texts?: Texts | readonly { id: string; text: string }[];
}

/** A task: the block's task of its number, with its passages found in the text and the text's words. */
export interface MarkingTask {
  index: number;
  task: string;
  category: string;
  passages: readonly Span[];
  share: number;
  extra: number;
  /** The words of the text, as they are compared in a quotation, for an answer that quotes. */
  keys: readonly string[];
}

/** A mark of the answer: a first and a last word of the text, or a quotation (an example's answer, written by hand). */
export type MarkAnswerItem = Span | { quote: string };

/** The learner's marks. */
export type MarkAnswer = readonly MarkAnswerItem[];

export interface MarkingOptions {
  /** The app's languages, for about. */
  languages: readonly string[];
  /** The app's own texts by language and id, replacing built-in ones. */
  texts?: Readonly<Record<string, Texts>>;
}

const DEFAULT_SHARE = 0.6;

const isSpan = (value: unknown): value is Span =>
  typeof value === "object" &&
  value !== null &&
  Number.isInteger((value as Span).from) &&
  Number.isInteger((value as Span).to) &&
  (value as Span).from >= 0 &&
  (value as Span).from <= (value as Span).to;

const isQuote = (value: unknown): value is { quote: string } =>
  typeof value === "object" && value !== null && typeof (value as { quote?: unknown }).quote === "string";

/** Whether `answer` is a list of marks. */
export const isMarkAnswer = (answer: unknown): answer is MarkAnswer =>
  Array.isArray(answer) && answer.every((item) => isSpan(item) || isQuote(item));

/** The block's texts by id. */
const ownTexts = (props: MarkingProps | undefined): Texts => {
  const given = props?.texts;
  if (given === undefined) return {};
  return Array.isArray(given)
    ? Object.fromEntries((given as readonly { id: string; text: string }[]).map((one) => [one.id, one.text]))
    : (given as Texts);
};

/** The exercise functions of a marking exercise, with `about` in the app's languages. */
export function markingExercise(options: readonly string[] | MarkingOptions = ["de"]) {
  const { languages, texts = {} } = Array.isArray(options)
    ? { languages: options as readonly string[] }
    : (options as MarkingOptions);
  const t = (lang: string, id: string, values?: Record<string, string>, props?: MarkingProps) =>
    textIn(lang, id, values, { ...texts[lang], ...ownTexts(props) });

  /** The marks of an answer as spans: a quotation is looked for in the text; one that is not there marks nothing. */
  function spansOf(task: MarkingTask, answer: MarkAnswer): Span[] {
    return answer.flatMap((item) => {
      if (isSpan(item)) return item.to < task.keys.length ? [{ from: item.from, to: item.to }] : [];
      const found = findQuote(task.keys, item.quote);
      return typeof found === "string" ? [] : [found];
    });
  }

  /** Whether a mark fits a passage: each shares `share` of the other's words. */
  const fits = (task: MarkingTask, mark: Span, passage: Span) => {
    const common = overlap(mark, passage);
    return common >= task.share * length(passage) && common >= task.share * length(mark);
  };

  /** The passages no mark fits, and the marks that fit no passage. */
  function compare(task: MarkingTask, answer: MarkAnswer) {
    const marks = spansOf(task, answer);
    return {
      marks,
      missed: task.passages.filter((passage) => !marks.some((mark) => fits(task, mark, passage))),
      extra: marks.filter((mark) => !task.passages.some((passage) => fits(task, mark, passage))),
    };
  }

  /** The task of `seed`: task number n is the block's task n, around again after the last. */
  function generate(seed: number, props: MarkingProps): MarkingTask {
    const count = props.tasks.length;
    const index = ((((Math.trunc(seed) - 1) % count) + count) % count) | 0;
    const task = props.tasks[index];
    if (task === undefined) throw new Error("the block gives no tasks");
    const model = parseText(props.text);
    if (model.words.length === 0) throw new Error("the block's text is empty");
    const keys = keysOf(model);
    if (task.passages.length === 0) throw new Error(`task ${index + 1} lists no passages`);
    const passages = task.passages.map((quote) => {
      const found = findQuote(keys, quote);
      if (found === "missing") throw new Error(`task ${index + 1}: the passage “${quote}” is not in the text`);
      if (found === "ambiguous") {
        throw new Error(
          `task ${index + 1}: the passage “${quote}” occurs more than once in the text; quote more words`,
        );
      }
      return found;
    });
    const share = task.share ?? DEFAULT_SHARE;
    if (!(share > 0 && share <= 1))
      throw new Error(`task ${index + 1}: share is ${share}; give a number above 0 up to 1`);
    return { index, task: task.task, category: task.category, passages, share, extra: task.extra ?? 0, keys };
  }

  function check(task: MarkingTask, answer: unknown): boolean {
    if (!isMarkAnswer(answer)) return false;
    const { missed, extra } = compare(task, answer);
    return missed.length === 0 && extra.length <= task.extra;
  }

  /** The passages as marks. */
  const solution = (task: MarkingTask): MarkAnswer => task.passages.map((passage) => ({ ...passage }));

  /** A wrong answer: a mark on the first word that no passage touches, else none. */
  function wrong(task: MarkingTask): MarkAnswer {
    const free = task.keys.findIndex(
      (_, i) => !task.passages.some((passage) => overlap({ from: i, to: i }, passage) > 0),
    );
    return free < 0 || task.extra > 0 ? [] : [{ from: free, to: free }];
  }

  /** The message for a wrong answer: how many passages were found, where the missing ones roughly are, the extra marks. */
  function reason(task: MarkingTask, answer: unknown, props: MarkingProps, lang: string): string | undefined {
    if (!isMarkAnswer(answer) || answer.length === 0) return undefined;
    const say = (id: string, values?: Record<string, string>) => t(lang, id, values, props);
    const model = parseText(props.text);
    const { missed, extra } = compare(task, answer);
    const own = { ...texts[lang], ...ownTexts(props) };
    const parts = [
      say("found", { found: String(task.passages.length - missed.length), total: String(task.passages.length) }),
    ];
    if (missed.length > 0) {
      const blocks = new Map<string, number>();
      for (const passage of missed) {
        const [from, to] = stretch(model, model.words[passage.from]?.line ?? 1);
        const key = where(
          model,
          { from: model.lines[from - 1]?.first ?? 0, to: model.lines[to - 1]?.last ?? 0 },
          lang,
          own,
        );
        blocks.set(key, (blocks.get(key) ?? 0) + 1);
      }
      const places = [...blocks.entries()];
      if (places.length === 1) {
        const [place, count] = places[0] ?? ["", 0];
        parts.push(say(count === 1 ? "missing-one" : "missing-many", { where: place, count: String(count) }));
      } else {
        parts.push(say("missing-more", { where: places.map(([place]) => place).join(", ") }));
      }
    }
    if (extra.length === 1 && extra[0] !== undefined) {
      parts.push(say("extra-one", { where: where(model, extra[0], lang, own), text: excerpt(model, extra[0]) }));
    } else if (extra.length > 1) {
      const list = extra.map((mark) => `${where(model, mark, lang, own)} „${excerpt(model, mark, 5)}“`).join("; ");
      parts.push(say("extra-many", { list }));
    }
    return parts.join(" ");
  }

  /** The text and its solution in restricted Markdown, for the page without JavaScript. */
  function describe(task: MarkingTask, props: MarkingProps, lang: string) {
    const model = parseText(props.text);
    const own = { ...texts[lang], ...ownTexts(props) };
    const lines = task.passages.map((passage) => {
      const place = where(model, passage, lang, own);
      const quote = model.words
        .slice(passage.from, passage.to + 1)
        .map((word) => word.text)
        .join(" ");
      return "- " + escapeMarkdown(textIn(lang, "describe-solution", { where: place, text: quote }, own));
    });
    return {
      task: `${escapeMarkdown(task.task)}\n\n${markdownOf(model)}`,
      solution: lines.join("\n"),
    };
  }

  /** What "Prüfen" says before the learner marked anything. */
  const unanswered = (props: MarkingProps, lang: string): string => t(lang, "unanswered", undefined, props);

  const inLanguages = (id: string) => Object.fromEntries(languages.map((lang) => [lang, t(lang, id)]));
  const about = {
    task: inLanguages("about-task"),
    answer: inLanguages("about-answer"),
    correct: inLanguages("about-correct"),
    mistakes: ["about-too-little", "about-too-much"].map(inLanguages),
  };
  return { generate, check, solution, wrong, reason, describe, about, unanswered };
}
