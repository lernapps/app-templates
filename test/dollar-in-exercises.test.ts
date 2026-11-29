// A dollar sign in the plain texts of exercises (pieces.ts): \$ is a dollar sign, as in a text block's Markdown, and
// code `…` is never a formula, so that a cell reference such as $D$4 can be shown; $…$ stays a formula. The same for
// the build's texts (renderWithFormulas), the browser's feedback (fractionHtml), the formulas the build checks, a
// generated exercise's templates (tokenize) and a text made only of formulas (formulaAlternative).
import { describe, expect, test } from "vite-plus/test";
import { formulaProblems, renderInline, renderWithFormulas } from "../runtime/shared/text/markdown.ts";
import { fractionHtml, fractionProblems } from "../runtime/shared/text/fraction.ts";
import { pieces } from "../runtime/shared/text/pieces.ts";
import { formulaAlternative } from "../runtime/shared/text/speech.ts";
import { tokenize } from "../runtime/explainer/generated/texts.ts";
import { questionIn, type Question } from "../runtime/shared/questions/question.ts";
import { answerText, renderQuestion } from "../runtime/shared/questions/render.ts";

describe("a plain text of an exercise", () => {
  test("\\$ is a dollar sign, code is code, $…$ a formula", () => {
    expect(pieces("Die Zelle \\$D\\$4 und `$A$1`, dazu $x^2$.")).toEqual([
      { kind: "text", text: "Die Zelle $D$4 und " },
      { kind: "code", text: "$A$1" },
      { kind: "text", text: ", dazu " },
      { kind: "formula", text: "x^2" },
      { kind: "text", text: "." },
    ]);
  });

  test("the build renders a cell reference as text and code, a formula as MathML", () => {
    const html = renderWithFormulas("Was steht in \\$D\\$4? Und in `$B$2`? Und $x$?");
    expect(html).toContain("Was steht in $D$4?");
    expect(html).toContain("<code>$B$2</code>");
    expect(html.match(/<math/g)).toHaveLength(1);
    expect(renderWithFormulas("\\$D\\$4 + $1$")).toMatch(/^\$D\$4 \+ <math/);
  });

  test("the browser's feedback does the same", () => {
    expect(fractionHtml("Bezug \\$D\\$4, nicht `D4`")).toBe("Bezug $D$4, nicht <code>D4</code>");
    expect(fractionHtml("$\\frac{1}{2}$")).toContain("<mfrac>");
  });

  test("a cell reference is no formula to check", () => {
    expect(formulaProblems("\\$D\\$4 und `$\\foo$`")).toEqual([]);
    expect(fractionProblems("\\$D\\$4 und `$\\sqrt{2}$`")).toEqual([]);
    expect(formulaProblems("$\\foo$")).toHaveLength(1);
  });

  test("a text with a cell reference is not only formulas", () => {
    expect(formulaAlternative("`$D$4`", "de")).toBeUndefined();
    expect(formulaAlternative("\\$D\\$4", "de")).toBeUndefined();
    expect(formulaAlternative("$x$", "de")).toBeDefined();
  });
});

describe("a generated exercise's template", () => {
  test("keeps \\$ and code as written, its placeholders filled in, and its formulas as formulas", () => {
    expect(tokenize("In \\$A\\$1 + $x = {{a}}$ steht `=SUMME({{b}})`, Zelle {{c}}.")).toBe(
      "In \\$A\\$1 + $x = {\\text{⟦a⟧}}$ steht `=SUMME(⟦b⟧)`, Zelle ⟦c⟧.",
    );
  });

  test("renders \\$ as a dollar sign in its Markdown", () => {
    expect(renderInline(tokenize("Zelle \\$D\\$4"), (href) => href)).toBe("Zelle $D$4");
  });
});

describe("a matching question's right entries", () => {
  const question = questionIn(
    {
      id: "bezuege",
      type: "matching",
      text: "Ordne zu.",
      pairs: [
        { left: "absolut", right: "\\$A\\$1" },
        { left: "gemischt", right: "$A1" },
      ],
      explanation: "Ein $ hält die Spalte oder Zeile fest.",
    } as unknown as Question<string>,
    "de",
  );

  test("show \\$ as a dollar sign in the choices, and never as a formula", () => {
    const html = renderQuestion(question);
    expect(html).toContain(">$A$1</option>");
    expect(html).toContain(">$A1</option>");
  });

  test("show as text in the solution line too", () => {
    const line = answerText(question, "de", renderWithFormulas);
    expect(line).toContain("$A$1");
    expect(line).not.toContain("<math");
  });
});
