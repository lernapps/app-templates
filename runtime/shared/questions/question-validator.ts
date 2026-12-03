// Compiled Ajv validator for a single question (question.v1.schema.json). Separated from validate.ts so browser
// bundles can alias this file to a precompiled Ajv standalone validator without bundling Ajv's runtime compiler.
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import blocksSchema from "../blocks/blocks.v1.schema.json" with { type: "json" };
import textSchema from "../text/text.v1.schema.json" with { type: "json" };
import schema from "./question.v1.schema.json" with { type: "json" };
import type { Question } from "./question.ts";

const ajv = new Ajv2020({ allErrors: true, strict: true });
for (const each of [textSchema, blocksSchema, schema]) ajv.addSchema(each);

const ref = `${schema.$id}#/$defs/question`;
export const validateOne: ValidateFunction<Question> = (() => {
  const validate = ajv.getSchema<Question>(ref);
  if (validate === undefined) throw new Error(`the question's schema has no ${ref}`);
  return validate;
})();
