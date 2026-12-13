import { expect, test } from "vite-plus/test";
import { AnnotatedText, type Category } from "@lernapps/app-templates/explainer/components/annotated-text";

test("it is the runtime's AnnotatedText", () => {
  const categories: Category[] = [{ id: "figure", name: "Figure" }];
  expect(AnnotatedText.name).toBe("AnnotatedText");
  expect(categories).toHaveLength(1);
});
