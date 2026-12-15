import { useEffect, useState } from "react";
import { X, ArrowLeftRight, Droplets, Wind, ShieldAlert, Sparkles, Thermometer } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import SearchBar from "./SearchBar";
import {
  City,
  Lang,
  POPULAR_CITIES,
  Unit,
  WeatherData,
  WindUnit,
  describe,
  fetchWeather,
  formatNum,
  formatWind,
  temp,
} from "../lib/weather";

interface Props {
  baseCity: City;
  baseData: WeatherData;
  unit: Unit;
  windUnit: WindUnit;
  lang: Lang;
  onClose: () => void;
}

export default function CityCompareModal({ baseCity, baseData, unit, windUnit, lang, onClose }: Props) {
  const isFa = lang === "fa";
  const defaultTarget = POPULAR_CITIES.find((c) => c.name !== baseCity.name) ?? POPULAR_CITIES[1];
  const [targetCity, setTargetCity] = useState<City>(defaultTarget);
  const [targetData, setTargetData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    fetchWeather(targetCity.latitude, targetCity.longitude, ctrl.signal)
      .then((d) => {
        setTargetData(d);
        setLoading(false);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [targetCity]);

  const diffTemp = targetData
    ? Math.round(targetData.current.temperature - baseData.current.temperature)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4 backdrop-blur-xl">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/25 bg-slate-900/95 p-4 sm:p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-sky-300" />
            <h3 className="text-base sm:text-lg font-bold">
              {isFa ? "مقایسه هم‌زمان دو شهر" : "Side-by-Side City Comparison"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3.5">
          <label className="mb-1.5 block text-xs text-white/70">
            {isFa ? "انتخاب شهر دوم برای مقایسه:" : "Select second city to compare:"}
          </label>
          <SearchBar
            onSelect={setTargetCity}
            onLocate={() => {}}
            locating={false}
            lang={lang}
            placeholder={isFa ? "جستجوی شهر دوم..." : "Search second city..."}
          />
        </div>

        {/* Always 2-Column Side-by-Side Header Cards (Mobile & Desktop) */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4">
          <div className="rounded-2xl sm:rounded-3xl border border-white/20 bg-white/[0.07] p-3.5 sm:p-5">
            <div className="text-[10px] sm:text-xs text-sky-300">{isFa ? "شهر فعلی" : "Current"}</div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <h4 className="truncate text-base sm:text-2xl font-extrabold">
                {isFa ? baseCity.name : baseCity.enName ?? baseCity.name}
              </h4>
              <WeatherIcon code={baseData.current.code} isDay={baseData.current.isDay} className="h-7 w-7 sm:h-10 sm:w-10" />
            </div>
            <div className="mt-2 text-3xl sm:text-5xl font-thin">{temp(baseData.current.temperature, unit, lang)}</div>
            <div className="mt-1 truncate text-xs sm:text-sm text-white/75">{describe(baseData.current.code, lang)}</div>
          </div>

          <div className="rounded-2xl sm:rounded-3xl border border-white/20 bg-white/[0.07] p-3.5 sm:p-5">
            <div className="text-[10px] sm:text-xs text-amber-300">{isFa ? "شهر مقصد" : "Target"}</div>
            {loading || !targetData ? (
              <div className="flex h-28 items-center justify-center text-xs text-white/60">
                {isFa ? "در حال دریافت..." : "Loading..."}
              </div>
            ) : (
              <>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <h4 className="truncate text-base sm:text-2xl font-extrabold">
                    {isFa ? targetCity.name : targetCity.enName ?? targetCity.name}
                  </h4>
                  <WeatherIcon code={targetData.current.code} isDay={targetData.current.isDay} className="h-7 w-7 sm:h-10 sm:w-10" />
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-3xl sm:text-5xl font-thin">{temp(targetData.current.temperature, unit, lang)}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] sm:text-xs font-semibold" dir="ltr">
                    {diffTemp > 0 ? `+${diffTemp}°` : `${diffTemp}°`}
                  </span>
                </div>
                <div className="mt-1 truncate text-xs sm:text-sm text-white/75">{describe(targetData.current.code, lang)}</div>
              </>
            )}
          </div>
        </div>

        {/* Direct Metric-by-Metric Comparison Rows */}
        {targetData && !loading && (
          <div className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs sm:text-sm">
            <div className="grid grid-cols-3 items-center py-2.5">
              <span className="font-semibold">{temp(baseData.current.feelsLike, unit, lang)}</span>
              <span className="flex items-center justify-center gap-1 text-white/65">
                <Thermometer className="h-3.5 w-3.5 text-rose-300" />
                {isFa ? "احساس واقعی" : "Feels Like"}
              </span>
              <span className="text-end font-semibold">{temp(targetData.current.feelsLike, unit, lang)}</span>
            </div>

            <div className="grid grid-cols-3 items-center py-2.5">
              <span className="font-semibold">{formatNum(baseData.current.humidity, lang)}%</span>
              <span className="flex items-center justify-center gap-1 text-white/65">
                <Droplets className="h-3.5 w-3.5 text-sky-300" />
                {isFa ? "رطوبت" : "Humidity"}
              </span>
              <span className="text-end font-semibold">{formatNum(targetData.current.humidity, lang)}%</span>
            </div>

            <div className="grid grid-cols-3 items-center py-2.5">
              <span className="font-semibold">
                {formatWind(baseData.current.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
              </span>
              <span className="flex items-center justify-center gap-1 text-white/65">
                <Wind className="h-3.5 w-3.5 text-emerald-300" />
                {isFa ? "باد" : "Wind"}
              </span>
              <span className="text-end font-semibold">
                {formatWind(targetData.current.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
              </span>
            </div>

            <div className="grid grid-cols-3 items-center py-2.5">
              <span className="font-semibold">{formatNum(baseData.airQuality?.aqi ?? 0, lang)}</span>
              <span className="flex items-center justify-center gap-1 text-white/65">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
                AQI
              </span>
              <span className="text-end font-semibold">{formatNum(targetData.airQuality?.aqi ?? 0, lang)}</span>
            </div>

            <div className="grid grid-cols-3 items-center py-2.5">
              <span className="font-semibold">{formatNum(baseData.analytics.comfortScore, lang)}/100</span>
              <span className="flex items-center justify-center gap-1 text-white/65">
                <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                {isFa ? "آسایش" : "Comfort"}
              </span>
              <span className="text-end font-semibold">{formatNum(targetData.analytics.comfortScore, lang)}/100</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
