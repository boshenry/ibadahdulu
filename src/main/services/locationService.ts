import type Database from "better-sqlite3";
import type { CityOption, LocationRecord, ProvinceOption, SaveLocationInput } from "../../shared/types.js";
import { EquranService } from "./equranService.js";

interface LocationRow {
  id: string;
  province_id: string;
  province_name: string;
  city_id: string;
  city_name: string;
  source: "manual" | "geolocation_suggestion";
  is_active: number;
  created_at: string;
  updated_at: string;
}

export class LocationService {
  constructor(private readonly db: Database.Database, private readonly equran: EquranService) {}

  listProvinces(): Promise<ProvinceOption[]> {
    return this.equran.listProvinces();
  }

  listCities(province: ProvinceOption): Promise<CityOption[]> {
    return this.equran.listCities(province);
  }

  saveActiveLocation(input: SaveLocationInput): LocationRecord {
    const now = new Date().toISOString();
    const id = `${input.provinceId}:${input.cityId}`;
    const save = this.db.transaction(() => {
      this.db.prepare("UPDATE locations SET is_active = 0, updated_at = ? WHERE is_active = 1").run(now);
      this.db.prepare(`
INSERT INTO locations (id, province_id, province_name, city_id, city_name, source, is_active, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  province_name = excluded.province_name,
  city_name = excluded.city_name,
  source = excluded.source,
  is_active = 1,
  updated_at = excluded.updated_at
`).run(id, input.provinceId, input.provinceName, input.cityId, input.cityName, input.source, now, now);
      this.db.prepare(`
INSERT INTO app_settings (key, value, updated_at) VALUES ('active_location_id', ?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`).run(id, now);
    });
    save();
    const location = this.getActiveLocation();
    if (!location) throw new Error("Lokasi gagal disimpan.");
    return location;
  }

  getActiveLocation(): LocationRecord | null {
    const row = this.db.prepare("SELECT * FROM locations WHERE is_active = 1 LIMIT 1").get() as LocationRow | undefined;
    return row ? mapLocation(row) : null;
  }
}

function mapLocation(row: LocationRow): LocationRecord {
  return {
    id: row.id,
    provinceId: row.province_id,
    provinceName: row.province_name,
    cityId: row.city_id,
    cityName: row.city_name,
    source: row.source,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
