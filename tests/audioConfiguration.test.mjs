import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("application exposes only Subuh and general adzan audio", async () => {
  const [types, service, database, alarmService] = await Promise.all([
    read("src/shared/types.ts"),
    read("src/main/services/audioService.ts"),
    read("src/main/db/database.ts"),
    read("src/main/services/alarmService.ts")
  ]);

  assert.match(types, /AudioKey = "adzan-subuh" \| "adzan-umum";/);
  assert.match(service, /"adzan-subuh": "Adzan_Subuh\.wav"/);
  assert.match(service, /"adzan-umum": "Adzan\.wav"/);
  assert.doesNotMatch(`${types}\n${service}\n${database}\n${alarmService}`, /reminder-soft/);
});

test("existing reminder-soft settings migrate to general adzan", async () => {
  const migrations = await read("src/main/db/migrations.ts");

  assert.match(migrations, /version: 3/);
  assert.match(migrations, /UPDATE alarm_settings[\s\S]*audio_key = 'adzan-umum'[\s\S]*audio_key = 'reminder-soft'/);
});
test("about page credits the public-domain Doha adhan recordings", async () => {
  const about = await read("src/renderer/pages/AboutPage.tsx");

  assert.match(about, /Adhan Recordings from Doha, Qatar/);
  assert.match(about, /Public Domain Mark 1\.0/);
  assert.match(about, /https:\/\/archive\.org\/details\/adhan\.recordings\.from\.doha\.qatar/);
});