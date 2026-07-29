import { contextBridge, ipcRenderer } from "electron";
import type { AlarmAction, FitCurrentWindowInput, IbadahDuluApi, ProvinceOption, SaveLocationInput, UpdateAlarmSettingInput, UpdateAppSettingsInput } from "../shared/types.js";

const api: IbadahDuluApi = {
  app: {
    bootstrap: () => ipcRenderer.invoke("app:bootstrap"),
    fitCurrentWindow: (input: FitCurrentWindowInput) => ipcRenderer.invoke("app:fit-current-window", input),
    relaunch: () => ipcRenderer.invoke("app:relaunch")
  },
  settings: {
    get: () => ipcRenderer.invoke("settings:get"),
    update: (input: UpdateAppSettingsInput) => ipcRenderer.invoke("settings:update", input)
  },
  location: {
    listProvinces: () => ipcRenderer.invoke("location:list-provinces"),
    listCities: (province: ProvinceOption) => ipcRenderer.invoke("location:list-cities", province),
    saveActiveLocation: (input: SaveLocationInput) => ipcRenderer.invoke("location:save-active", input)
  },
  schedule: {
    getToday: () => ipcRenderer.invoke("schedule:get-today"),
    refreshToday: () => ipcRenderer.invoke("schedule:refresh-today")
  },
  alarm: {
    listSettings: () => ipcRenderer.invoke("alarm:list-settings"),
    updateSetting: (input: UpdateAlarmSettingInput) => ipcRenderer.invoke("alarm:update-setting", input),
    listLogs: () => ipcRenderer.invoke("alarm:list-logs"),
    clearLogs: () => ipcRenderer.invoke("alarm:clear-logs"),
    triggerTest: (prayerKey: string) => ipcRenderer.invoke("alarm:trigger-test", prayerKey),
    getActiveEvent: (alarmLogId: string) => ipcRenderer.invoke("alarm:get-active-event", alarmLogId),
    acknowledge: (alarmLogId: string, action: AlarmAction, reason?: string | null) => ipcRenderer.invoke("alarm:acknowledge", { alarmLogId, action, reason }),
    getRawatibMode: () => ipcRenderer.invoke("alarm:get-rawatib-mode"),
    updateRawatibMode: (mode: "10" | "12") => ipcRenderer.invoke("alarm:update-rawatib-mode", mode)
  },
  audio: {
    getStatuses: () => ipcRenderer.invoke("audio:get-statuses")
  }
};

contextBridge.exposeInMainWorld("ibadahDulu", api);
