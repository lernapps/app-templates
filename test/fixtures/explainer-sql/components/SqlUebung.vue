<script setup lang="ts">
// An SQL exercise: the task of the number seed, and the runtime's SqlQuery, which runs the learner's query on the
// database shown and on the hidden one and emits answer with both results. Its logic is in SqlUebung.ts. The explainer
// draws "Prüfen", checks the answer and gives the feedback, the task number and "Neue Aufgabe".
import { computed } from "vue";
import { SqlQuery, type SqlAnswer } from "@lernapps/app-templates/explainer/engines/sql";
import { generate } from "./SqlUebung.ts";

const props = defineProps<{
  /**
   * The database the learner sees, by its folder in src/datasets/.
   * @verbatim
   */
  database: string;
  /**
   * The database with the same tables that the learner does not see.
   * @verbatim
   */
  hidden: string;
  /** The tasks, one per task number. */
  tasks: {
    /** The task. */
    task: string;
    /**
     * The query that solves it.
     * @verbatim
     */
    solution: string;
    /**
     * Whether the order of the rows counts.
     * @verbatim
     */
    order?: "any" | "exact";
    /**
     * The tables the field lists, when the task needs only some.
     * @verbatim
     */
    tables?: string[];
    /** The typical mistakes, each a query or a pattern of the engine's error, with the app's message. */
    mistakes?: {
      /**
       * The query of the mistake.
       * @verbatim
       */
      sql?: string;
      /**
       * A pattern of the engine's error message, for a mistake that does not run.
       * @verbatim
       */
      error?: string;
      /** The app's message for it. */
      message: string;
    }[];
  }[];
  /** The task number, which the explainer gives. */
  seed: number;
  /** Whether the explainer checked the answer the component has now. */
  checked: boolean;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
const emit = defineEmits<{ answer: [SqlAnswer | undefined] }>();

// the task of the number the explainer gives; "Neue Aufgabe" mounts the component afresh with another
const task = computed(() => props.tasks[generate(props.seed, props).index]);
</script>

<template>
  <div class="sql-uebung">
    <p>{{ task?.task }}</p>
    <SqlQuery
      :database="database"
      :hidden="hidden"
      :lang="lang"
      :checked="checked"
      :tables="task?.tables"
      @answer="(answer: SqlAnswer | undefined) => emit('answer', answer)"
    />
  </div>
</template>
