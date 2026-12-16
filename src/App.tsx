import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  AlertTriangle,
  Globe,
  Palette as PaletteIcon,
  Star,
  ShieldAlert,
  Home,
  Activity,
  CalendarDays,
  Radar,
} from "lucide-react";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import SmartNowcastCard from "./components/SmartNowcastCard";
import ActivitySuitabilityCard from "./components/ActivitySuitabilityCard";
import RoutePlannerCard from "./components/RoutePlannerCard";
import HistoricalBaselineCard from "./components/HistoricalBaselineCard";
import Details from "./components/Details";
import Hourly from "./components/Hourly";
import Daily from "./components/Daily";
import AnalyticsPanel from "./components/AnalyticsPanel";
import LifestyleAdvisor from "./components/LifestyleAdvisor";
import GoldenHourCard from "./components/GoldenHourCard";
import RadarMap from "./components/RadarMap";
import CityCompareModal from "./components/CityCompareModal";
import WeatherIcon from "./components/WeatherIcon";
import { Background, Particles } from "./components/Background";
import {
  City,
  Lang,
  Overview,
  POPULAR_CITIES,
  ThemeMode,
  Unit,
  WeatherData,
  WindUnit,
  fetchOverview,
  fetchWeather,
  getWeatherAlerts,
  paletteOf,
  reverseName,
  temp,
} from "./lib/weather";
import { cn } from "./utils/cn";

const STORAGE_CITY = "asemoon:city";
const STORAGE_PINNED = "asemoon:pinned";
const STORAGE_UNIT = "asemoon:unit";
const STORAGE_WIND = "asemoon:wind";
const STORAGE_LANG = "asemoon:lang";
const STORAGE_THEME = "asemoon:theme";

function loadCity(): City {
  try {
    const raw = localStorage.getItem(STORAGE_CITY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return POPULAR_CITIES[0];
}

function loadPinned(): City[] {
  try {
    const raw = localStorage.getItem(STORAGE_PINNED);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore */
  }
  return POPULAR_CITIES.slice(0, 6);
}

export default function App() {
  const [city, setCity] = useState<City>(loadCity);
  const [pinnedCities, setPinnedCities] = useState<City[]>(loadPinned);
  const [unit, setUnit] = useState<Unit>(() => (localStorage.getItem(STORAGE_UNIT) as Unit) || "C");
  const [windUnit, setWindUnit] = useState<WindUnit>(() => (localStorage.getItem(STORAGE_WIND) as WindUnit) || "kmh");
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(STORAGE_LANG) as Lang) || "fa");
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    () => (localStorage.getItem(STORAGE_THEME) as ThemeMode) || "dynamic",
  );

  const [data, setData] = useState<WeatherData | null>(null);
  const [overview, setOverview] = useState<Overview[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [activeNav, setActiveNav] = useState<"top" | "analytics" | "forecast" | "radar">("top");
  const [nonce, setNonce] = useState(0);

  const isFa = lang === "fa";

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dir = isFa ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [isFa, lang]);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    fetchWeather(city.latitude, city.longitude, ctrl.signal)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        console.error(e);
        setError(
          isFa
            ? "دریافت اطلاعات آب‌وهوا ممکن نشد. اتصال اینترنت خود را بررسی کنید."
            : "Unable to retrieve weather telemetry. Check your network connection.",
        );
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [city, nonce, isFa]);

  useEffect(() => {
    fetchOverview(pinnedCities)
      .then(setOverview)
      .catch(() => setOverview(null));
  }, [pinnedCities, nonce]);

  const selectCity = useCallback((c: City) => {
    setCity(c);
    localStorage.setItem(STORAGE_CITY, JSON.stringify(c));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const isPinned = useMemo(
    () =>
      pinnedCities.some(
        (c) => Math.abs(c.latitude - city.latitude) < 0.02 && Math.abs(c.longitude - city.longitude) < 0.02,
      ),
    [pinnedCities, city],
  );

  const togglePinCity = () => {
    setPinnedCities((prev) => {
      const exists = prev.some(
        (c) => Math.abs(c.latitude - city.latitude) < 0.02 && Math.abs(c.longitude - city.longitude) < 0.02,
      );
      const next = exists
        ? prev.filter(
            (c) => !(Math.abs(c.latitude - city.latitude) < 0.02 && Math.abs(c.longitude - city.longitude) < 0.02),
          )
        : [city, ...prev];
      localStorage.setItem(STORAGE_PINNED, JSON.stringify(next));
      return next;
    });
  };

  const toggleUnit = (u: Unit) => {
    setUnit(u);
    localStorage.setItem(STORAGE_UNIT, u);
  };

  const toggleWindUnit = () => {
    const next: WindUnit = windUnit === "kmh" ? "ms" : "kmh";
    setWindUnit(next);
    localStorage.setItem(STORAGE_WIND, next);
  };

  const toggleLang = () => {
    const next: Lang = lang === "fa" ? "en" : "fa";
    setLang(next);
    localStorage.setItem(STORAGE_LANG, next);
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ["dynamic", "crimson", "midnight"];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
    localStorage.setItem(STORAGE_THEME, next);
  };

  const scrollToSection = (id: "top" | "analytics" | "forecast" | "radar") => {
    setActiveNav(id);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(`sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setError(
        isFa ? "مرورگر شما از تعیین موقعیت پشتیبانی نمی‌کند." : "Geolocation is not supported by your browser.",
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await reverseName(latitude, longitude, lang);
        selectCity({ name: name ?? (isFa ? "موقعیت من" : "My Location"), latitude, longitude });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError(
          isFa
            ? "دسترسی به موقعیت مکانی مجاز نشد. می‌توانید شهر را جستجو کنید."
            : "Location permission denied. Search manually instead.",
        );
      },
      { timeout: 10000 },
    );
  };

  const code = data?.current.code ?? 0;
  const isDay = data?.current.isDay ?? true;
  const palette = useMemo(() => paletteOf(code, isDay, themeMode), [code, isDay, themeMode]);
  const alerts = useMemo(() => (data ? getWeatherAlerts(data, lang) : []), [data, lang]);

  const themeBadge =
    themeMode === "dynamic"
      ? isFa
        ? "تم هوشمند"
        : "Auto Sky"
      : themeMode === "crimson"
        ? isFa
          ? "زرشکی"
          : "Crimson"
        : isFa
          ? "سرمه‌ای"
          : "Midnight";

  return (
    <div className="relative min-h-screen overflow-x-hidden text-white" dir={isFa ? "rtl" : "ltr"}>
      {showSplash && (
        <div
          dir="ltr"
          className="animate-splash-screen fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040714]/95 backdrop-blur-3xl"
        >
          <div
            className="pointer-events-none absolute h-72 w-72 rounded-full opacity-35 blur-[95px]"
            style={{ background: palette.accent }}
          />
          <div className="animate-splash-reveal relative flex flex-col items-center px-6 text-center">
            <span className="mb-3 text-[11px] font-semibold uppercase tracking-[0.42em] text-white/55">
              Designed by
            </span>
            <h2
              className="animate-shimmer bg-clip-text text-4xl font-black tracking-[0.14em] text-transparent sm:text-6xl"
              style={{
                backgroundImage: `linear-gradient(90deg, #ffffff, ${palette.accent}, #ffffff, ${palette.accent}, #ffffff)`,
              }}
            >
              mlaki2078
            </h2>
            <div
              className="animate-splash-line mt-5 h-[2px] w-44 rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${palette.accent}, transparent)`,
                boxShadow: `0 0 18px ${palette.accent}`,
              }}
            />
          </div>
        </div>
      )}

      <Background palette={palette} code={code} />
      <Particles code={code} isDay={isDay} />
      <div className="grain pointer-events-none fixed inset-0 z-[2]" />

      <div className="relative z-10 mx-auto max-w-6xl px-3.5 pb-24 pt-4 sm:px-6 md:px-8 md:pb-12 md:pt-8">
        {/* Header */}
        <header className="relative z-30 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div
                className="relative flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 backdrop-blur-xl"
                style={{ boxShadow: `0 0 32px -4px ${palette.accent}` }}
              >
                <WeatherIcon code={2} className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div>
                <h1
                  className="animate-shimmer bg-clip-text text-xl sm:text-2xl font-black tracking-tight text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(90deg,#fff,${palette.accent},#fff,${palette.accent},#fff)`,
                  }}
                >
                  mlaki2078
                </h1>
                <p className="text-[11px] sm:text-xs text-white/70">
                  {isFa ? "تحلیل اقلیمی و هواشناسی زنده" : "Climate Analytics & Live Weather"}
                </p>
              </div>
            </div>

            {/* Mobile Quick Controls */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                onClick={cycleTheme}
                className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-xl"
              >
                <PaletteIcon className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                {themeBadge}
              </button>
              <button
                onClick={toggleLang}
                className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-xl"
              >
                <Globe className="h-3.5 w-3.5 text-sky-300" />
                {isFa ? "EN" : "فا"}
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <SearchBar onSelect={selectCity} onLocate={locate} locating={locating} lang={lang} />

            <div className="hidden items-center gap-2 lg:flex">
              <button
                onClick={cycleTheme}
                className="flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/15 px-3.5 py-2.5 text-xs font-medium backdrop-blur-xl transition hover:bg-white/25"
              >
                <PaletteIcon className="h-4 w-4" style={{ color: palette.accent }} />
                {themeBadge}
              </button>
              <button
                onClick={toggleLang}
                className="flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/15 px-3.5 py-2.5 text-xs font-bold backdrop-blur-xl transition hover:bg-white/25"
              >
                <Globe className="h-4 w-4 text-sky-300" />
                {isFa ? "English" : "فارسی"}
              </button>
            </div>
          </div>
        </header>

        {/* Pinned cities strip + unit toggles (Clean 2-row layout on mobile) */}
        <div className="relative z-20 mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-2 sm:order-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-white/70 sm:hidden">
              <Star className="h-3.5 w-3.5 text-amber-300" />
              {isFa ? "شهرهای پین‌شده" : "Pinned Cities"}
            </span>

            <div className="flex shrink-0 items-center gap-1.5" dir="ltr">
              <button
                onClick={toggleWindUnit}
                className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-xl transition hover:bg-white/20"
              >
                {windUnit === "kmh" ? "km/h" : "m/s"}
              </button>

              <div className="relative flex rounded-full border border-white/25 bg-white/10 p-0.5 text-[11px] backdrop-blur-xl">
                {(["C", "F"] as Unit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => toggleUnit(u)}
                    className={cn(
                      "rounded-full px-2.5 py-1 font-semibold transition",
                      unit === u ? "bg-white text-slate-900 shadow" : "text-white/80 hover:text-white",
                    )}
                  >
                    °{u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1.5 sm:order-1 sm:gap-2 overflow-x-auto px-1 py-1">
            <span className="hidden shrink-0 items-center gap-1 text-xs text-white/60 sm:flex">
              <Star className="h-3.5 w-3.5 text-amber-300" />
            </span>
            {pinnedCities.map((c, i) => {
              const active =
                Math.abs(c.latitude - city.latitude) < 0.02 && Math.abs(c.longitude - city.longitude) < 0.02;
              const o = overview?.[i];
              const label = isFa ? c.name : c.enName ?? c.name;
              return (
                <button
                  key={`${c.name}-${c.latitude}`}
                  onClick={() => selectCity(c)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full border py-1.5 pl-3 pr-3.5 text-xs sm:text-sm backdrop-blur-xl transition",
                    active
                      ? "border-white bg-white text-slate-900 shadow-[0_6px_24px_-6px_rgba(255,255,255,0.7)]"
                      : "border-white/20 bg-white/10 text-white hover:-translate-y-0.5 hover:bg-white/20",
                  )}
                >
                  <span className={active ? "font-bold" : "font-medium"}>{label}</span>
                  {o && (
                    <span className="flex items-center gap-1 text-[11px]" dir="ltr">
                      <span className={active ? "[&_svg]:text-slate-700" : ""}>
                        <WeatherIcon code={o.code} isDay={o.isDay} className="h-3.5 w-3.5" />
                      </span>
                      <span className={active ? "font-semibold" : "text-white/80"}>
                        {temp(o.temperature, unit, lang)}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Critical Live Weather Alert Banners */}
        {alerts.length > 0 && (
          <div className="mt-4 space-y-2">
            {alerts.map((al, idx) => (
              <div
                key={idx}
                className={cn(
                  "animate-fade-up flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm backdrop-blur-xl",
                  al.level === "danger"
                    ? "border-rose-400/50 bg-rose-500/25 text-rose-50 shadow-[0_0_25px_-6px_rgba(244,63,94,0.6)]"
                    : "border-amber-300/50 bg-amber-500/20 text-amber-50",
                )}
              >
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
                <div>
                  <div className="font-bold">{al.title}</div>
                  <div className="mt-0.5 text-white/85">{al.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-rose-300/40 bg-rose-500/25 p-4 text-sm backdrop-blur-xl">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              onClick={() => setNonce((n) => n + 1)}
              className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 hover:bg-white/30"
            >
              <RefreshCw className="h-4 w-4" />
              {isFa ? "تلاش دوباره" : "Retry"}
            </button>
          </div>
        )}

        <main className="mt-3 sm:mt-4">
          {!data && loading && <Skeleton />}
          {data && (
            <div className={cn("space-y-3.5 sm:space-y-4 transition-opacity duration-500", loading && "opacity-40")}>
              <CurrentWeather
                city={city}
                data={data}
                unit={unit}
                windUnit={windUnit}
                lang={lang}
                palette={palette}
                isPinned={isPinned}
                onTogglePin={togglePinCity}
                onCompareClick={() => setCompareOpen(true)}
              />
              <SmartNowcastCard data={data} unit={unit} lang={lang} palette={palette} />
              <ActivitySuitabilityCard data={data} lang={lang} palette={palette} />
              <LifestyleAdvisor data={data} lang={lang} palette={palette} />
              <GoldenHourCard data={data} lang={lang} palette={palette} />
              <RoutePlannerCard baseCity={city} unit={unit} windUnit={windUnit} lang={lang} palette={palette} />
              <div id="sec-analytics" className="scroll-mt-4 space-y-3.5 sm:space-y-4">
                <HistoricalBaselineCard
                  city={city}
                  todayTemp={data.current.temperature}
                  unit={unit}
                  lang={lang}
                  palette={palette}
                />
                <AnalyticsPanel data={data} unit={unit} lang={lang} palette={palette} />
              </div>
              <div id="sec-forecast" className="scroll-mt-4 space-y-3.5 sm:space-y-4">
                <Hourly data={data} unit={unit} lang={lang} palette={palette} />
                <Details data={data} palette={palette} windUnit={windUnit} lang={lang} />
                <Daily data={data} unit={unit} lang={lang} />
              </div>
              <div id="sec-radar" className="scroll-mt-4">
                <RadarMap city={city} lang={lang} />
              </div>
            </div>
          )}
        </main>

        <footer className="mt-10 text-center text-xs font-medium tracking-wide text-white/65">
          طراحی شده توسط mlaki2078
        </footer>
      </div>

      {/* Floating Glass Bottom Navigation Dock for Mobile */}
      {data && (
        <nav className="fixed inset-x-4 bottom-3.5 z-40 mx-auto flex max-w-sm items-center justify-around rounded-full border border-white/25 bg-slate-950/75 px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-2xl md:hidden">
          {[
            { id: "top" as const, icon: Home, label: isFa ? "نمای کلی" : "Overview" },
            { id: "analytics" as const, icon: Activity, label: isFa ? "تحلیل" : "Analytics" },
            { id: "forecast" as const, icon: CalendarDays, label: isFa ? "پیش‌بینی" : "Forecast" },
            { id: "radar" as const, icon: Radar, label: isFa ? "رادار" : "Radar" },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                  active ? "bg-white text-slate-950 shadow" : "text-white/75 hover:text-white",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {compareOpen && data && (
        <CityCompareModal
          baseCity={city}
          baseData={data}
          unit={unit}
          windUnit={windUnit}
          lang={lang}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="grid items-center gap-6 py-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="h-5 w-48 animate-pulse rounded-full bg-white/15" />
          <div className="h-14 w-64 animate-pulse rounded-2xl bg-white/15" />
          <div className="h-48 w-72 animate-pulse rounded-3xl bg-white/10" />
        </div>
        <div className="mx-auto h-64 w-64 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="h-60 animate-pulse rounded-[28px] bg-white/10" />
    </div>
  );
}
