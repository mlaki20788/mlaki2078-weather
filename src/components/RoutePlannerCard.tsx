import { useState } from "react";
import { Navigation, AlertTriangle, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import Card from "./Card";
import SearchBar from "./SearchBar";
import WeatherIcon from "./WeatherIcon";
import {
  City,
  Lang,
  POPULAR_CITIES,
  Palette,
  RouteWaypointWeather,
  Unit,
  WindUnit,
  fetchRouteWeather,
  formatNum,
  formatWind,
  temp,
} from "../lib/weather";

export default function RoutePlannerCard({
  baseCity,
  unit,
  windUnit,
  lang,
  palette,
}: {
  baseCity: City;
  unit: Unit;
  windUnit: WindUnit;
  lang: Lang;
  palette: Palette;
}) {
  const isFa = lang === "fa";
  const defaultDest = POPULAR_CITIES.find((c) => c.name === "رشت") ?? POPULAR_CITIES[5];
  const [origin, setOrigin] = useState<City>(baseCity);
  const [destination, setDestination] = useState<City>(defaultDest);
  const [depHour, setDepHour] = useState<number>(() => (new Date().getHours() + 1) % 24);
  const [waypoints, setWaypoints] = useState<RouteWaypointWeather[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyzeRoute = async () => {
    setLoading(true);
    try {
      const res = await fetchRouteWeather(origin, destination, depHour, lang);
      setWaypoints(res);
    } catch {
      setWaypoints(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title={isFa ? "هواشناسی مسیر سفر (مبدأ تا مقصد)" : "Travel Route Weather Forecast"}
      icon={<Navigation className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={240}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <div>
          <label className="mb-1 block text-xs text-white/70">
            {isFa ? `مبدأ (${origin.name})` : `Origin (${origin.enName ?? origin.name})`}
          </label>
          <SearchBar
            onSelect={setOrigin}
            onLocate={() => setOrigin(baseCity)}
            locating={false}
            lang={lang}
            placeholder={isFa ? origin.name : origin.enName ?? origin.name}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">
            {isFa ? `مقصد (${destination.name})` : `Destination (${destination.enName ?? destination.name})`}
          </label>
          <SearchBar
            onSelect={setDestination}
            onLocate={() => {}}
            locating={false}
            lang={lang}
            placeholder={isFa ? destination.name : destination.enName ?? destination.name}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">{isFa ? "ساعت حرکت" : "Departure"}</label>
          <select
            value={depHour}
            onChange={(e) => setDepHour(Number(e.target.value))}
            className="h-[44px] w-full rounded-2xl border border-white/20 bg-slate-900/80 px-3 text-sm text-white outline-none"
          >
            {Array.from({ length: 24 }).map((_, h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleAnalyzeRoute}
          disabled={loading}
          className="flex h-[44px] items-center justify-center gap-2 rounded-2xl bg-white px-5 text-xs sm:text-sm font-bold text-slate-950 shadow-lg transition hover:bg-white/90 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : isFa ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          <span>{isFa ? "بررسی مسیر" : "Check Route"}</span>
        </button>
      </div>

      {waypoints && (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {waypoints.map((wp, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5"
            >
              <div className="flex items-center justify-between text-xs text-white/65">
                <span className="truncate font-bold text-white">{wp.label}</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]" dir="ltr">
                  {wp.etaTime}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-2xl font-extrabold">{temp(wp.temperature, unit, lang)}</span>
                <WeatherIcon code={wp.code} isDay={wp.isDay} className="h-8 w-8" />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-white/75">
                <span>
                  {isFa ? "بارش" : "Rain"}: {formatNum(wp.rainChance, lang)}%
                </span>
                <span>
                  {isFa ? "باد" : "Wind"}: {formatWind(wp.windSpeed, windUnit, lang)}
                </span>
              </div>

              {wp.hazardNote ? (
                <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-2.5 py-1 text-[11px] font-medium text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{wp.hazardNote}</span>
                </div>
              ) : (
                <div className="mt-2 rounded-xl bg-emerald-500/15 px-2.5 py-1 text-[11px] text-emerald-200">
                  {isFa ? "مسیر ایمن و پایدار" : "Clear road conditions"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
