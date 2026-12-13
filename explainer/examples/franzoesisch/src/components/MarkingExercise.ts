// The logic of MarkingExercise.vue, a marking exercise: the runtime's markingExercise (dec-annotated-text). A task is one
// of the block's tasks, by its number; check compares the learner's marks with the passages the task quotes.
import { markingExercise } from "@lernapps/app-templates/explainer/components/annotated-text-logic";

export type {
  MarkAnswer,
  MarkingProps,
  MarkingTask,
} from "@lernapps/app-templates/explainer/components/annotated-text-logic";

export const { generate, check, solution, wrong, reason, describe, about, unanswered } = markingExercise(["de"]);
