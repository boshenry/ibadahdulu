import { app } from "electron";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { AudioKey, AudioStatus } from "../../shared/types.js";

const audioFiles: Record<AudioKey, string> = {
  "adzan-subuh": "Adzan_Subuh.wav",
  "adzan-umum": "Adzan.wav"
};

export class AudioService {
  getStatuses(): AudioStatus[] {
    return (Object.keys(audioFiles) as AudioKey[]).map((key) => this.getStatus(key));
  }

  getStatus(key: AudioKey): AudioStatus {
    const fileName = audioFiles[key];
    return { key, fileName, exists: existsSync(this.getAudioPath(key)) };
  }

  getAudioUrl(key: AudioKey): string | null {
    const audioPath = this.getAudioPath(key);
    if (!existsSync(audioPath)) return null;
    return pathToFileURL(audioPath).toString();
  }

  private getAudioPath(key: AudioKey): string {
    const baseDir = app.isPackaged
      ? path.join(process.resourcesPath, "assets", "audio")
      : path.join(process.cwd(), "assets", "audio");
    return path.join(baseDir, audioFiles[key]);
  }
}
