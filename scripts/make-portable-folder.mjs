import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const releaseDir = join(process.cwd(), "release");
const sourceDir = join(releaseDir, "win-unpacked");
const portableDir = join(releaseDir, "ibadah-dulu-portable");
const latestPortableDir = join(releaseDir, "ibadah-dulu-portable-latest");
const sourceExe = join(sourceDir, "electron.exe");

if (process.platform !== "win32") {
  process.exit(0);
}

if (!existsSync(sourceExe)) {
  throw new Error(`Missing built executable: ${sourceExe}`);
}

function createPortableCopy(targetDir) {
  const portableExe = join(targetDir, "ibadah-dulu.exe");
  rmSync(targetDir, { recursive: true, force: true });
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
  copyFileSync(sourceExe, portableExe);
  rmSync(join(targetDir, "electron.exe"), { force: true });
}

createPortableCopy(portableDir);
createPortableCopy(latestPortableDir);
