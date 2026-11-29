import { expect, test } from "vite-plus/test";
import { SpreadsheetFlow, cellView } from "@lernapps/app-templates/explainer/components/spreadsheet";

test("it is the runtime's SpreadsheetFlow, with an arrow from the sum's range to the sum", () => {
  expect(SpreadsheetFlow.name).toBe("SpreadsheetFlow");
  const view = cellView(
    [
      { cell: "D2", value: 100 },
      { cell: "D3", value: 93 },
      { cell: "D5", formula: "=SUM(D2:D3)" },
    ],
    "de",
  );
  expect(view.arrows).toEqual([
    { from: "D2", to: "D5" },
    { from: "D3", to: "D5" },
  ]);
});
