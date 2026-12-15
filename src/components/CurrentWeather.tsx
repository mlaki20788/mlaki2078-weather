import { useState } from "react";
import { MapPin, Droplets, Wind, ArrowUp, ArrowDown, Star, Columns2, Share2, Check } from "lucide-react";
import HeroArt from "./HeroArt";
import AmbientSoundButton from "./AmbientSoundButton";
import {
  City,
  Lang,
  Palette,
  Unit,
  WeatherData,
  WindUnit,
  advice,
  describe,
  formatNum,
  formatWind,
  fullPersianDate,
  hhmm,
  temp,
} from "../lib/weather";
import { cn } from "../utils/cn";

interface Props {
  city: City;
  data: WeatherData;
  unit: Unit;
  windUnit: WindUnit;
  lang: Lang;
  palette: Palette;
  isPinned: boolean;
  onTogglePin: () => void;
  onCompareClick: () => void;
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm backdrop-blur-xl shadow-sm">
      {children}
    </span>
  );
}

export default function CurrentWeather({
  city,
  data,
  unit,
  windUnit,
  lang,
  palette,
  isPinned,
  onTogglePin,
  onCompareClick,
}: Props) {
  const [copied, setCopied] = useState(false);
  const { current: c, daily } = data;
  const today = daily[0];
  const tip = advice(data, lang);
  const displayName = lang === "en" && city.enName ? city.enName : city.name;
  const place = [city.region && city.region !== city.name ? city.region : null, city.country]
    .filter(Boolean)
    .join(lang === "fa" ? "، " : ", ");

  const handleShare = async () => {
    const isFa = lang === "fa";
    const aqiPart = data.airQuality ? ` | AQI: ${formatNum(data.airQuality.aqi, lang)}` : "";
    const text = isFa
      ? `🌤 گزارش آب‌وهوای ${displayName}
` +
        `🌡 دما: ${temp(c.temperature, unit, lang)} (${describe(c.code, lang)})
` +
        `💧 رطوبت: ${formatNum(c.humidity, lang)}٪ | 💨 باد: ${formatWind(c.windSpeed, windUnit, lang)} ${windUnit === "kmh" ? "km/h" : "m/s"}${aqiPart}
` +
        `✨ آسایش حرارتی: ${formatNum(data.analytics.comfortScore, lang)}/100
` +
        `🔗 طراحی شده توسط mlaki2078`
      : `🌤 Weather Report — ${displayName}
` +
        `🌡 Temp: ${temp(c.temperature, unit, lang)} (${describe(c.code, lang)})
` +
        `💧 Humidity: ${c.humidity}% | 💨 Wind: ${formatWind(c.windSpeed, windUnit, lang)} ${windUnit === "kmh" ? "km/h" : "m/s"}${aqiPart}
` +
        `✨ Comfort Index: ${data.analytics.comfortScore}/100
` +
        `🔗 Designed by mlaki2078`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayName} — mlaki2078 Weather`,
          text,
          url: window.location.href,
        });
        return;
      } catch {
        /* fallback to clipboard */
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}
${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  };

  return (
    <section className="relative grid items-center gap-4 py-2 sm:py-4 md:grid-cols-[1.15fr_0.85fr] md:py-6">
      <div className="animate-fade-up relative z-10">
        {/* Live badge + Date */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-white/85 md:justify-start">
          <span className="relative flex h-2.5 w-2.5">
            <span className={cn("absolute inset-0 rounded-full", data.fromCache ? "bg-amber-400" : "bg-emerald-300")} />
            <svg className="absolute -inset-1.5 h-5 w-5" viewBox="0 0 20 20">
              <circle
                className="animate-pulse-ring"
                cx="10"
                cy="10"
                r="5"
                fill={data.fromCache ? "#fbbf24" : "#6ee7b7"}
              />
            </svg>
          </span>
          <span className="font-medium">
            {data.fromCache
              ? lang === "fa"
                ? "حالت آفلاین (کش)"
                : "Offline Cache"
              : lang === "fa"
                ? "زنده"
                : "LIVE"}
          </span>
          <span className="text-white/40">•</span>
          <span>
            {fullPersianDate(c.time, lang)} · {hhmm(c.time, lang)}
          </span>
        </div>

        {/* City title */}
        <div className="mt-2.5 text-center md:text-start">
          <h2 className="inline-flex items-center justify-center gap-x-2 text-3xl font-extrabold tracking-tight sm:text-4xl md:justify-start md:text-6xl">
            <MapPin className="h-7 w-7 shrink-0 sm:h-8 sm:w-8 md:h-11 md:w-11" style={{ color: palette.accent }} />
            <span>{displayName}</span>
          </h2>
          {place && <p className="mt-0.5 text-xs sm:text-sm text-white/70">{place}</p>}
        </div>

        {/* Action buttons: Pin, Compare, Share, Ambient Sound */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <button
            onClick={onTogglePin}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition",
              isPinned
                ? "border-amber-300/60 bg-amber-400/25 text-amber-200"
                : "border-white/20 bg-white/10 text-white/85 hover:bg-white/20",
            )}
          >
            <Star className={cn("h-3.5 w-3.5", isPinned && "fill-amber-300 text-amber-300")} />
            {isPinned ? (lang === "fa" ? "پین‌شده" : "Pinned") : lang === "fa" ? "پین شهر" : "Pin"}
          </button>

          <button
            onClick={onCompareClick}
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-xl transition hover:bg-white/20"
          >
            <Columns2 className="h-3.5 w-3.5 text-sky-300" />
            {lang === "fa" ? "مقایسه" : "Compare"}
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-xl transition hover:bg-white/20"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-emerald-200">{lang === "fa" ? "کپی شد!" : "Copied!"}</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-amber-200" />
                <span>{lang === "fa" ? "اشتراک" : "Share"}</span>
              </>
            )}
          </button>

          <AmbientSoundButton code={c.code} isDay={c.isDay} lang={lang} />
        </div>

        {/* Mobile Cinematic Hero Stage */}
        <div className="relative mt-4 flex flex-col items-center justify-center rounded-[30px] border border-white/20 bg-linear-to-b from-white/[0.13] to-white/[0.02] px-4 py-5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.35)] md:hidden">
          <div
            className="pointer-events-none absolute top-6 h-44 w-44 rounded-full opacity-45 blur-3xl"
            style={{ background: palette.accent }}
          />
          <div className="relative h-44 w-44" key={`mob-${c.code}-${c.isDay}`}>
            <HeroArt code={c.code} isDay={c.isDay} />
          </div>

          <div dir="ltr" className="-mt-2 flex items-start justify-center gap-1" style={{ lineHeight: 0.9 }}>
            <span
              className="bg-linear-to-b from-white via-white to-white/30 bg-clip-text font-thin text-transparent drop-shadow-[0_10px_28px_rgba(0,0,0,0.25)]"
              style={{ fontSize: "5.6rem", letterSpacing: "-0.04em", fontWeight: 200 }}
            >
              {temp(c.temperature, unit, lang).replace("°", "")}
            </span>
            <span className="mt-3 text-4xl font-light" style={{ color: palette.accent }}>
              °
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline justify-center gap-x-2.5">
            <p className="text-2xl font-extrabold">{describe(c.code, lang)}</p>
            <p className="text-xs text-white/75">
              {lang === "fa" ? "احساس واقعی" : "Feels like"} {temp(c.feelsLike, unit, lang)}
            </p>
          </div>
        </div>

        {/* Desktop Big Temperature */}
        <div
          dir="ltr"
          className="mt-2 hidden items-start justify-start gap-1 text-left md:flex"
          style={{ lineHeight: 0.9 }}
        >
          <span
            className="bg-linear-to-b from-white via-white to-white/25 bg-clip-text font-thin text-transparent drop-shadow-[0_8px_30px_rgba(0,0,0,0.15)]"
            style={{ fontSize: "clamp(7rem, 15vw, 13rem)", letterSpacing: "-0.04em", fontWeight: 200 }}
          >
            {temp(c.temperature, unit, lang).replace("°", "")}
          </span>
          <span
            className="mt-10 font-light"
            style={{ fontSize: "clamp(3rem, 5vw, 5rem)", color: palette.accent }}
          >
            °
          </span>
        </div>

        <div className="mt-1.5 hidden flex-wrap items-baseline gap-x-3 gap-y-1 md:flex">
          <p className="text-4xl font-bold">{describe(c.code, lang)}</p>
          <p className="text-base text-white/75">
            {lang === "fa" ? "احساس واقعی" : "Feels like"} {temp(c.feelsLike, unit, lang)}
          </p>
        </div>

        {/* Quick Telemetry Chips */}
        <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
          <Chip>
            <ArrowUp className="h-3.5 w-3.5 text-rose-200" />
            {temp(today.max, unit, lang)}
          </Chip>
          <Chip>
            <ArrowDown className="h-3.5 w-3.5 text-sky-200" />
            {temp(today.min, unit, lang)}
          </Chip>
          <Chip>
            <Droplets className="h-3.5 w-3.5 text-sky-200" />
            {lang === "fa" ? "بارش" : "Rain"} {formatNum(today.rainChance, lang)}
            {lang === "fa" ? "٪" : "%"}
          </Chip>
          <Chip>
            <Wind className="h-3.5 w-3.5 text-emerald-200" />
            {formatWind(c.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
          </Chip>
        </div>

        {/* Smart Advice Pill */}
        <div
          className="mt-4 sm:mt-6 inline-flex w-full sm:w-auto max-w-full items-center gap-3 rounded-2xl border border-white/25 bg-white/15 py-2.5 pl-4 pr-3 backdrop-blur-xl"
          style={{ boxShadow: `0 0 40px -12px ${palette.accent}` }}
        >
          <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-xl sm:text-2xl">
            {tip.emoji}
          </span>
          <span className="text-xs sm:text-sm font-medium leading-5 sm:leading-6 md:text-base">{tip.text}</span>
        </div>
      </div>

      {/* Desktop art side */}
      <div className="relative mx-auto hidden aspect-square w-full max-w-[420px] md:block">
        <div className="animate-fade-in h-full w-full" key={`${c.code}-${c.isDay}`}>
          <HeroArt code={c.code} isDay={c.isDay} />
        </div>
      </div>
    </section>
  );
}
