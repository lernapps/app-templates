import { expect, test } from "vite-plus/test";
import { Spreadsheet } from "@lernapps/app-templates/explainer/components/spreadsheet";

test("it is the runtime's Spreadsheet", () => {
  expect(Spreadsheet.name).toBe("Spreadsheet");
});
