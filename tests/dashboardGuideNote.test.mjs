import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("dashboard guide renders the selected prayer note", async () => {
  const source = await readFile(new URL("../src/renderer/pages/DashboardPage.tsx", import.meta.url), "utf8");

  assert.match(source, /catatan:\s*applied\.catatan/);
  assert.match(source, /\{nextGuide\.catatan\}/);
});
