<script setup lang="ts">
// A spreadsheet exercise: the task of the number seed in the runtime's SpreadsheetExercise, which shows its sheet,
// works the learner's formula out at once and emits answer with it. Its logic is in FormelAufgabe.ts. The explainer
// draws "Prüfen", checks the answer and gives the feedback, the task number and "Neue Aufgabe".
import { computed } from "vue";
import { SpreadsheetExercise, type FormulaAnswer } from "@lernapps/app-templates/explainer/components/spreadsheet";
import { generate } from "./FormelAufgabe.ts";

const props = defineProps<{
  /** The tasks, one per task number. */
  tasks: {
    /** The task above the sheet. */
    task: string;
    /** The sheet's cells. */
    cells: {
      /** @verbatim */
      cell: string;
      value?: number;
      text?: string;
      bool?: boolean;
      /** @verbatim */
      formula?: string;
      formulaText?: string;
    }[];
    /**
     * The cell the formula goes into.
     * @verbatim
     */
    target: string;
    /**
     * The cells the formula is copied into.
     * @verbatim
     */
    copyTo?: string[];
    /**
     * A right formula in English notation.
     * @verbatim
     */
    solution: string;
    /** A right formula in English notation with texts in the page's language. */
    solutionText?: string;
    /**
     * The functions the formula must contain, by their English names.
     * @verbatim
     */
    require?: string[];
    /**
     * The cells whose numbers change in the hidden sheets.
     * @verbatim
     */
    vary: string[];
    /** The hidden sheets, a number for each cell of vary. */
    hidden: { values: number[] }[];
    /** Typical mistakes with the app's message. */
    mistakes?: {
      /**
       * A formula in English notation.
       * @verbatim
       */
      formula?: string;
      /**
       * A pattern of the formula as typed.
       * @verbatim
       */
      pattern?: string;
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
const emit = defineEmits<{ answer: [FormulaAnswer | undefined] }>();

// the task of the number the explainer gives; "Neue Aufgabe" mounts the component afresh with another
const task = computed(() => generate(props.seed, props));
</script>

<template>
  <SpreadsheetExercise
    :task="task"
    :checked="checked"
    :lang="lang"
    @answer="(answer: FormulaAnswer | undefined) => emit('answer', answer)"
  />
</template>
