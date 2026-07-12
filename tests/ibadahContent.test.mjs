import assert from "node:assert/strict";
import test from "node:test";

async function importIbadahContentModule() {
  return import("../dist/shared/ibadahContent.js");
}

test("blank saved note falls back to the prayer default note", async () => {
  const { applyPrayerGuide, ibadahContent } = await importIbadahContentModule();

  const applied = applyPrayerGuide(
    ibadahContent.isya,
    "isya",
    { isya: { catatan: "   " } },
    { isya: "" }
  );

  assert.equal(applied.catatan, ibadahContent.isya.catatan);
});

test("non-blank saved guide note still overrides the default note", async () => {
  const { applyPrayerGuide, ibadahContent } = await importIbadahContentModule();

  const applied = applyPrayerGuide(
    ibadahContent.isya,
    "isya",
    { isya: { catatan: "Catatan khusus Isya" } },
    {}
  );

  assert.equal(applied.catatan, "Catatan khusus Isya");
});
