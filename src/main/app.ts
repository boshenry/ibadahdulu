import { BrowserWindow, Menu, Tray, app, nativeImage } from "electron";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { getDatabase } from "./db/database.js";
import { registerIpcHandlers } from "./ipc/registerIpc.js";
import { AlarmScheduler } from "./scheduler/alarmScheduler.js";
import { AlarmService } from "./services/alarmService.js";
import { AppSettingsService } from "./services/appSettingsService.js";
import { AudioService } from "./services/audioService.js";
import { EquranService } from "./services/equranService.js";
import { LocationService } from "./services/locationService.js";
import { ScheduleService } from "./services/scheduleService.js";
import type { AppSettings } from "../shared/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let appSettings: AppSettingsService | null = null;

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 720,
    minWidth: 960,
    minHeight: 640,
    title: "Ibadah Dulu",
    backgroundColor: "#F7F5EF",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "../preload/index.cjs")
    }
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  mainWindow.on("minimize" as never, (event: { preventDefault(): void }) => {
    if (!shouldMinimizeToTray()) return;
    event.preventDefault();
    mainWindow?.hide();
  });
  mainWindow.on("close", (event) => {
    if (isQuitting) return;
    if (!shouldMinimizeToTray()) {
      isQuitting = true;
      return;
    }
    event.preventDefault();
    mainWindow?.hide();
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function showMainWindow(): void {
  if (!mainWindow) createMainWindow();
  mainWindow?.show();
  if (mainWindow?.isMinimized()) mainWindow.restore();
  mainWindow?.focus();
}

function createTray(): void {
  if (tray) return;
  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, "assets", "icon", "tray.png")
    : path.resolve(__dirname, "../../assets/icon/tray.png");
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon.resize({ width: 16, height: 16 }));
  tray.setToolTip("Ibadah Dulu");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Buka Ibadah Dulu", click: showMainWindow },
    { label: "Sembunyikan", click: () => mainWindow?.hide() },
    { type: "separator" },
    {
      label: "Keluar",
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]));
  tray.on("double-click", showMainWindow);
  tray.on("click", showMainWindow);
}

function destroyTray(): void {
  tray?.destroy();
  tray = null;
}

function applyRuntimeSettings(settings: AppSettings): void {
  if (settings.minimizeToTray) createTray();
  else destroyTray();

  setLaunchOnStartup(settings.launchOnStartup);
}

function setLaunchOnStartup(enabled: boolean): void {
  if (process.platform !== "win32") {
    app.setLoginItemSettings({ openAtLogin: enabled });
    return;
  }

  const runKey = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run";
  const valueName = "Ibadah Dulu";
  if (!enabled) {
    try {
      execFileSync("reg", ["delete", runKey, "/v", valueName, "/f"], { stdio: "ignore", windowsHide: true });
    } catch {
      // Missing startup entry is fine.
    }
    return;
  }

  const executablePath = process.env.PORTABLE_EXECUTABLE_FILE ?? process.execPath;
  const command = `"${executablePath.replace(/"/g, "")}"`;
  execFileSync("reg", ["add", runKey, "/v", valueName, "/t", "REG_SZ", "/d", command, "/f"], { stdio: "ignore", windowsHide: true });
}

function shouldMinimizeToTray(): boolean {
  return appSettings?.getMinimizeToTray() ?? true;
}

app.whenReady().then(() => {
  const db = getDatabase();
  const equran = new EquranService();
  const locations = new LocationService(db, equran);
  const schedules = new ScheduleService(db, equran, locations);
  const audio = new AudioService();
  const settings = new AppSettingsService(db);
  appSettings = settings;
  const alarms = new AlarmService(
    db,
    audio,
    settings,
    path.join(__dirname, "../renderer/index.html"),
    path.join(__dirname, "../preload/index.cjs")
  );
  const scheduler = new AlarmScheduler(db, schedules, alarms);

  if (process.argv.includes("--smoke-test")) {
    console.log(JSON.stringify({ ok: true, today: schedules.getToday(), settings: settings.getSettings(), audio: audio.getStatuses(), alarmSettings: alarms.listSettings(), alarmLogs: alarms.listLogs(), scheduler: scheduler.getDebugState() }));
    app.quit();
    return;
  }

  registerIpcHandlers({ locations, schedules, alarms, audio, scheduler, settings, onSettingsUpdated: applyRuntimeSettings });
  scheduler.start();
  applyRuntimeSettings(settings.getSettings());
  createMainWindow();

  app.on("activate", () => {
    showMainWindow();
  });
});

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform === "darwin" && !isQuitting) return;
  app.quit();
});






