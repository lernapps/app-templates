import { describe, expect, test } from "vite-plus/test";
import { fractionHtml, fractionProblems } from "../runtime/shared/text/fraction.ts";
import { renderWithFormulas } from "../runtime/shared/text/markdown.ts";

describe("fractions in feedback (fraction.ts)", () => {
  test("a fraction, subscript or superscript is the MathML the build gives the same formula", () => {
    for (const tex of [
      "\\frac{3}{4}",
      "\\frac{1}{2}+\\frac{1}{3}",
      "x=\\frac{a}{b}",
      "R = R_1 + R_2",
      "R_{ges}",
      "R_{12}",
      "2^{10}",
      "\\frac{R_1}{R_2}",
      "\\frac{a^2}{b^2}",
    ]) {
      expect(fractionHtml(`$${tex}$`), tex).toBe(renderWithFormulas(`$${tex}$`));
    }
    expect(fractionHtml("$10^{-3}$")).toBe("<math><msup><mn>10</mn><mrow><mo>−</mo><mn>3</mn></mrow></msup></math>");
  });

  test("the text around a formula is escaped, and the formula stays where it is", () => {
    expect(fractionHtml("Du hast <b>$\\frac{3}{4}$</b> & mehr")).toBe(
      "Du hast &lt;b&gt;<math><mfrac><mn>3</mn><mn>4</mn></mfrac></math>&lt;/b&gt; &amp; mehr",
    );
    expect(fractionHtml("3/4 und ein Preis in €")).toBe("3/4 und ein Preis in €");
  });

  test("a formula outside the part it renders stays text, and the build reports it", () => {
    expect(fractionHtml("$\\sqrt{2}$")).toBe("$\\sqrt{2}$");
    expect(fractionProblems("$\\sqrt{2}$")[0]).toContain("\\sqrt is not supported");
    expect(fractionProblems("$\\frac{1}$")[0]).toContain("\\frac needs two arguments");
    expect(fractionProblems("$\\frac{1}{2$")[0]).toContain("not closed");
    expect(fractionProblems("$\\frac{1}{\\frac{2}{3}}$")[0]).toContain("a fraction inside a fraction");
    expect(fractionProblems("$_1$")[0]).toContain("_ needs a base");
    expect(fractionProblems("$R_{}$")[0]).toContain("_ has an empty script");
    expect(fractionProblems("$R_$")[0]).toContain("_ needs a single digit");
    expect(fractionProblems("$\\frac{3}{4}$ und $\\frac{1}{2}$")).toEqual([]);
    expect(fractionProblems("Formel: $R = R_1 + R_2$ und $2^{10}$")).toEqual([]);
  });
});
