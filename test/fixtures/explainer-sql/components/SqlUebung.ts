// The logic of SqlUebung.vue, an SQL exercise: the runtime's sqlExercise (dec-vetted-engine). A task is one of the
// block's tasks, by its number; the build runs its solution and typical mistakes on the database shown and on the
// hidden one, and check compares a learner's results on both with the solution's.
import { sqlExercise } from "@lernapps/app-templates/explainer/engines/sql-logic";

export type { SqlProps, SqlTask, SqlTaskProps } from "@lernapps/app-templates/explainer/engines/sql-logic";

export const { generate, check, solution, wrong, reason, describe, about, unanswered } = sqlExercise(["de", "en"]);
