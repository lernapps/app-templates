<script setup lang="ts">
// A sheet to look at and try out, without a task: the runtime's Spreadsheet (dec-spreadsheet), no exercise.
import { Spreadsheet } from "@lernapps/app-templates/explainer/components/spreadsheet";

defineProps<{
  /** The sheet's cells. */
  cells: {
    /**
     * The cell, such as B2.
     * @verbatim
     */
    cell: string;
    value?: number;
    text?: string;
    bool?: boolean;
    /**
     * A formula in English notation.
     * @verbatim
     */
    formula?: string;
    /** A formula in English notation with texts in the page's language. */
    formulaText?: string;
  }[];
  /** The sheet's name, for a screen reader. */
  name: string;
  /** Whether the learner may change cells. */
  editable?: boolean;
  /** A formula that a button copies into more cells. */
  copy?: {
    /** @verbatim */
    from: string;
    /** @verbatim */
    to: string[];
  };
  /**
   * The cell chosen at the start.
   * @verbatim
   */
  start?: string;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
</script>

<template>
  <Spreadsheet :cells="cells" :name="name" :editable="editable" :copy="copy" :start="start" :lang="lang" />
</template>
