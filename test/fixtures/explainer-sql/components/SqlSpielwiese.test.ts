import { expect, test } from "vite-plus/test";
import { SqlQuery } from "@lernapps/app-templates/explainer/engines/sql";

test("it is the runtime's SqlQuery", () => {
  expect(SqlQuery.name).toBe("SqlQuery");
});
