// The logic of FormelAufgabe.vue, a spreadsheet exercise: the runtime's spreadsheetExercise (dec-spreadsheet). A task
// is one of the block's tasks, by its number; check compares what the learner's formula works out with the solution,
// in the sheet shown and in the hidden sheets, in the target cell and in each cell it is copied to.
import { spreadsheetExercise } from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

export type {
  FormulaAnswer,
  SpreadsheetProps,
  SpreadsheetTask,
} from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

export const {
  generate,
  check,
  solution,
  wrong,
  reason,
  describe,
  about,
  unanswered,
  template,
  params,
  mistakes,
  show,
} = spreadsheetExercise(["de", "en"]);
