<script setup lang="ts">
// A text to read, mark and annotate: the runtime's AnnotatedText (dec-annotated-text). The marks, the notes and the line
// the learner reached stay on the device under the id, per text; nothing is sent.
import { AnnotatedText } from "@lernapps/app-templates/explainer/components/annotated-text";

defineProps<{
  /**
   * The text's id, which the device keeps its marks under.
   * @verbatim
   */
  id: string;
  /** The text's name, for a screen reader. */
  name: string;
  /** The text, one line of it for each line of the edition; a blank line ends a stanza. */
  text: string;
  /** The categories the learner marks with. */
  categories: {
    /**
     * The category's id.
     * @verbatim
     */
    id: string;
    /** The name the button shows. */
    name: string;
  }[];
  /** A line number stands at every n-th line, 5 when not given. */
  numberEvery?: number;
  /** Where the text comes from and its licence, one line below the text. */
  credit?: string;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
</script>

<template>
  <AnnotatedText
    :id="id"
    :name="name"
    :text="text"
    :categories="categories"
    :number-every="numberEvery ?? 5"
    :credit="credit ?? ''"
    :lang="lang"
  />
</template>
