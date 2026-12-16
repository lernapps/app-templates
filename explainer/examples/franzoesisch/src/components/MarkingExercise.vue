<script setup lang="ts">
// A marking exercise: the task of the number seed in the runtime's AnnotatedTextExercise, which shows the text, lets the
// learner mark passages and emits answer with the marks. Its logic is in MarkingExercise.ts. The explainer draws
// "Prüfen", checks the answer and gives the feedback, the task number and "Neue Aufgabe".
import { computed } from "vue";
import { AnnotatedTextExercise, type MarkAnswer } from "@lernapps/app-templates/explainer/components/annotated-text";
import { generate } from "./MarkingExercise.ts";

const props = defineProps<{
  /** The text, one line of it for each line of the edition; a blank line ends a stanza. */
  text: string;
  /** The tasks, one per task number. */
  tasks: {
    /** The task above the text. */
    task: string;
    /** What the learner marks, as the button names it. */
    category: string;
    /** The passages, as they stand in the text; punctuation at their ends does not matter. */
    passages: string[];
    /** The share of the words a mark must have in common with a passage, 0.6 when not given. */
    share?: number;
    /** How many marks may fit no passage, none when not given. */
    extra?: number;
  }[];
  /** The task number, which the explainer gives. */
  seed: number;
  /** Whether the explainer checked the answer the component has now. */
  checked: boolean;
  /** Where the text comes from and its licence, one line below the text. */
  credit?: string;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
const emit = defineEmits<{ answer: [MarkAnswer | undefined] }>();

// the task of the number the explainer gives; "Neue Aufgabe" mounts the component afresh with another
const task = computed(() => generate(props.seed, props));
</script>

<template>
  <AnnotatedTextExercise
    :text="text"
    :task="task.task"
    :category="task.category"
    :credit="credit ?? ''"
    :checked="checked"
    :lang="lang"
    @answer="(answer: MarkAnswer | undefined) => emit('answer', answer)"
  />
</template>
