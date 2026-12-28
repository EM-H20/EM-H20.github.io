import assert from "node:assert/strict";
import { test } from "node:test";
import { projectPages } from "./profile.ts";
import { FIELDS } from "./vault.ts";

const slugs = FIELDS.flatMap((field) => field.projects.map((p) => p.slug));

test("the intro's vault shows every project that has a detail page, once", () => {
  assert.deepEqual([...slugs].sort(), projectPages().map((page) => page.slug).sort());
});
