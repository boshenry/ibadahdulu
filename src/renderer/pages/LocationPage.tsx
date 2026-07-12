import { useEffect, useState } from "react";
import type { CityOption, LocationRecord, ProvinceOption } from "../../shared/types";

type LoadState = "idle" | "loading" | "error";

export function LocationPage({ onSaved }: { onSaved: () => Promise<void> }) {
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [provinceId, setProvinceId] = useState("");
  const [cityId, setCityId] = useState("");
  const [activeLocation, setActiveLocation] = useState<LocationRecord | null>(null);
  const [state, setState] = useState<LoadState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [geoSuggestion, setGeoSuggestion] = useState<string | null>(null);

  const selectedProvince = provinces.find((item) => item.id === provinceId) ?? activeProvinceOption(activeLocation, provinceId);
  const selectedCity = cities.find((item) => item.id === cityId) ?? activeCityOption(activeLocation, cityId);

  useEffect(() => {
    void loadProvinces();
    window.ibadahDulu.schedule.getToday()
      .then((result) => {
        if (!result.location) return;
        setActiveLocation(result.location);
        setProvinceId(result.location.provinceId);
        setCityId(result.location.cityId);
      })
      .catch(() => undefined);
  }, []);

  async function ensureProvinces() {
    if (provinces.length > 0 || state === "loading") return;
    await loadProvinces();
  }

  async function loadProvinces() {
    setState("loading");
    setMessage(null);
    try {
      const result = await window.ibadahDulu.location.listProvinces();
      setProvinces(result);
      setState("idle");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Gagal memuat provinsi dari EQuran. Cek koneksi internet lalu coba lagi.");
    }
  }

  async function loadCities(province: ProvinceOption) {
    setState("loading");
    setMessage(null);
    setCityId("");
    try {
      const result = await window.ibadahDulu.location.listCities(province);
      setCities(result);
      setState("idle");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Gagal memuat kabupaten/kota dari EQuran. Cek koneksi internet lalu coba lagi.");
    }
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setGeoSuggestion("Perangkat ini tidak menyediakan geolocation.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => setGeoSuggestion(`Saran koordinat: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}. Tetap pilih provinsi dan kabupaten/kota secara manual.`),
      () => setGeoSuggestion("Izin lokasi ditolak atau lokasi tidak tersedia. Pilih manual tetap bisa digunakan."),
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  async function saveLocation() {
    if (!selectedProvince || !selectedCity) {
      setMessage("Pilih provinsi dan kabupaten/kota dulu.");
      return;
    }
    setState("loading");
    setMessage(null);
    try {
      const saved = await window.ibadahDulu.location.saveActiveLocation({
        provinceId: selectedProvince.id,
        provinceName: selectedProvince.name,
        cityId: selectedCity.id,
        cityName: selectedCity.name,
        source: geoSuggestion ? "geolocation_suggestion" : "manual"
      });
      setActiveLocation(saved);
      await window.ibadahDulu.schedule.refreshToday();
      await onSaved();
      setState("idle");
      setMessage("Lokasi tersimpan.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Lokasi gagal disimpan.");
    }
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Lokasi</p>
          <h2>Lokasi jadwal sholat</h2>
        </div>
      </header>

      <section className="panel form-panel">
        {activeLocation ? (
          <div className="notice calm">Lokasi tersimpan: {activeLocation.cityName}, {activeLocation.provinceName}</div>
        ) : null}
        <p className="muted">Deteksi lokasi hanya memberi saran. Jadwal dipakai setelah kamu mengonfirmasi provinsi dan kabupaten/kota.</p>
        <div className="action-row">
          <button className="secondary" onClick={detectLocation}>Deteksi lokasi dari perangkat</button>
        </div>
        {geoSuggestion ? <div className="notice calm">{geoSuggestion}</div> : null}
        {message ? <div className={state === "error" ? "notice" : "notice calm"}>{message}</div> : null}

        <label>
          <span>Provinsi</span>
          <select
            value={provinceId}
            onFocus={() => void ensureProvinces()}
            onMouseDown={() => void ensureProvinces()}
            onChange={(event) => {
              const id = event.target.value;
              setProvinceId(id);
              const province = provinces.find((item) => item.id === id);
              if (province) void loadCities(province);
            }}
          >
            <option value="">{state === "loading" && provinces.length === 0 ? "Memuat provinsi..." : "Pilih provinsi"}</option>
            {activeLocation && !provinces.some((province) => province.id === activeLocation.provinceId) ? (
              <option value={activeLocation.provinceId}>{activeLocation.provinceName}</option>
            ) : null}
            {provinces.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}
          </select>
        </label>

        <label>
          <span>Kabupaten/Kota</span>
          <select value={cityId} onChange={(event) => setCityId(event.target.value)} disabled={!selectedProvince || state === "loading"}>
            <option value="">Pilih kabupaten/kota</option>
            {activeLocation && !cities.some((city) => city.id === activeLocation.cityId) ? (
              <option value={activeLocation.cityId}>{activeLocation.cityName}</option>
            ) : null}
            {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
        </label>

        <button className="primary" onClick={saveLocation} disabled={state === "loading"}>Simpan lokasi dan refresh jadwal</button>
      </section>
    </div>
  );
}

function activeProvinceOption(location: LocationRecord | null, provinceId: string): ProvinceOption | null {
  if (!location || location.provinceId !== provinceId) return null;
  return { id: location.provinceId, name: location.provinceName };
}

function activeCityOption(location: LocationRecord | null, cityId: string): CityOption | null {
  if (!location || location.cityId !== cityId) return null;
  return {
    id: location.cityId,
    name: location.cityName,
    provinceId: location.provinceId,
    provinceName: location.provinceName
  };
}

