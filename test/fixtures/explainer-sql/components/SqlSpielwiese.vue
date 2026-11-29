<script setup lang="ts">
// A field to try queries on a database of the app, without a task: the runtime's SqlQuery, no exercise.
import { SqlQuery } from "@lernapps/app-templates/explainer/engines/sql";

defineProps<{
  /**
   * The database, by its folder in src/datasets/.
   * @verbatim
   */
  database: string;
  /**
   * The query the field starts with.
   * @verbatim
   */
  initial: string;
  /** The page's language, which the explainer gives. */
  lang: string;
}>();
</script>

<template>
  <SqlQuery :database="database" :initial="initial" :lang="lang" />
</template>
