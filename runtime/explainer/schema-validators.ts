// Compiled Ajv validators for explainer format 1 and format 2 schemas. Separated from schema.ts so browser bundles can
// alias this file to precompiled Ajv standalone validators (no runtime code generation / CSP-safe).
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import schema from "./explainer.v1.schema.json" with { type: "json" };
import schemaV2 from "./explainer.v2.schema.json" with { type: "json" };
import { questionSchemas } from "../shared/questions/validate.ts";

const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
for (const each of questionSchemas) ajv.addSchema(each);
ajv.addSchema(schema);
ajv.addSchema(schemaV2);

const validator = (name: string, id = schema.$id): ValidateFunction => {
  const validate = ajv.getSchema(`${id}#/$defs/${name}`);
  if (validate === undefined) throw new Error(`the schema ${id} has no $defs/${name}`);
  return validate;
};

export interface ExplainerValidators {
  readonly app: ValidateFunction;
  readonly chapter: ValidateFunction;
  readonly page: ValidateFunction;
  readonly data: ValidateFunction;
  readonly event: ValidateFunction;
}

export const validators: ExplainerValidators = {
  app: validator("app"),
  chapter: validator("chapter"),
  page: validator("page"),
  data: validator("data"),
  event: validator("event"),
};

export const validatorsV2: ExplainerValidators = {
  ...validators,
  app: validator("app", schemaV2.$id),
  page: validator("page", schemaV2.$id),
};
