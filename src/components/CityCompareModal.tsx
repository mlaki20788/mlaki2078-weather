import { useEffect, useState } from "react";
import { X, ArrowLeftRight, Droplets, Wind, ShieldAlert, Sparkles } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xl">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[32px] border border-white/25 bg-slate-900/95 p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-2.5">
            <ArrowLeftRight className="h-5 w-5 text-sky-300" />
            <h3 className="text-lg font-bold">
              {isFa ? "مقایسه هم‌زمان دو شهر (City vs City)" : "Side-by-Side City Comparison"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-xs text-white/70">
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

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {/* City 1 */}
          <div className="rounded-3xl border border-white/20 bg-white/[0.07] p-5">
            <div className="text-xs text-sky-300">{isFa ? "شهر فعلی" : "Current City"}</div>
            <div className="mt-1 flex items-center justify-between">
              <h4 className="text-2xl font-extrabold">{isFa ? baseCity.name : baseCity.enName ?? baseCity.name}</h4>
              <WeatherIcon code={baseData.current.code} isDay={baseData.current.isDay} className="h-10 w-10" />
            </div>
            <div className="mt-3 text-5xl font-thin">{temp(baseData.current.temperature, unit, lang)}</div>
            <div className="mt-1 text-sm text-white/75">{describe(baseData.current.code, lang)}</div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-sm">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-white/70">
                  <Droplets className="h-4 w-4 text-sky-300" /> {isFa ? "رطوبت" : "Humidity"}
                </span>
                <span className="font-semibold">{formatNum(baseData.current.humidity, lang)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-white/70">
                  <Wind className="h-4 w-4 text-emerald-300" /> {isFa ? "سرعت باد" : "Wind"}
                </span>
                <span className="font-semibold">
                  {formatWind(baseData.current.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-white/70">
                  <ShieldAlert className="h-4 w-4 text-amber-300" /> AQI
                </span>
                <span className="font-semibold">{formatNum(baseData.airQuality?.aqi ?? 0, lang)}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-white/70">
                  <Sparkles className="h-4 w-4 text-purple-300" /> {isFa ? "آسایش حرارتی" : "Comfort"}
                </span>
                <span className="font-semibold">{formatNum(baseData.analytics.comfortScore, lang)}/100</span>
              </div>
            </div>
          </div>

          {/* City 2 */}
          <div className="rounded-3xl border border-white/20 bg-white/[0.07] p-5">
            <div className="text-xs text-amber-300">{isFa ? "شهر مقصد" : "Target City"}</div>
            {loading || !targetData ? (
              <div className="flex h-56 items-center justify-center text-sm text-white/60">
                {isFa ? "در حال دریافت اطلاعات..." : "Loading city data..."}
              </div>
            ) : (
              <>
                <div className="mt-1 flex items-center justify-between">
                  <h4 className="text-2xl font-extrabold">
                    {isFa ? targetCity.name : targetCity.enName ?? targetCity.name}
                  </h4>
                  <WeatherIcon code={targetData.current.code} isDay={targetData.current.isDay} className="h-10 w-10" />
                </div>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-5xl font-thin">{temp(targetData.current.temperature, unit, lang)}</span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold" dir="ltr">
                    {diffTemp > 0 ? `+${diffTemp}°` : `${diffTemp}°`}
                  </span>
                </div>
                <div className="mt-1 text-sm text-white/75">{describe(targetData.current.code, lang)}</div>

                <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-white/70">
                      <Droplets className="h-4 w-4 text-sky-300" /> {isFa ? "رطوبت" : "Humidity"}
                    </span>
                    <span className="font-semibold">{formatNum(targetData.current.humidity, lang)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-white/70">
                      <Wind className="h-4 w-4 text-emerald-300" /> {isFa ? "سرعت باد" : "Wind"}
                    </span>
                    <span className="font-semibold">
                      {formatWind(targetData.current.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-white/70">
                      <ShieldAlert className="h-4 w-4 text-amber-300" /> AQI
                    </span>
                    <span className="font-semibold">{formatNum(targetData.airQuality?.aqi ?? 0, lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-white/70">
                      <Sparkles className="h-4 w-4 text-purple-300" /> {isFa ? "آسایش حرارتی" : "Comfort"}
                    </span>
                    <span className="font-semibold">{formatNum(targetData.analytics.comfortScore, lang)}/100</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
