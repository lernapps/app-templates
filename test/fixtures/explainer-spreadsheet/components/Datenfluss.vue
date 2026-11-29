<script setup lang="ts">
// The data flow of a sheet's cells, and the steps of one cell's formula: the runtime's SpreadsheetFlow
// (dec-spreadsheet), no exercise.
import { SpreadsheetFlow } from "@lernapps/app-templates/explainer/components/spreadsheet";

defineProps<{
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
  /** Short names of cells for their boxes. */
  names: {
    /** @verbatim */
    cell: string;
    text: string;
  }[];
  /**
   * The cell whose formula the second view shows step by step.
   * @verbatim
   */
  expand?: string;
  /** The name of the view per cell. */
  name: string;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
</script>

<template>
  <SpreadsheetFlow :cells="cells" :names="names" :expand="expand" :name="name" :lang="lang" />
</template>
