import { MapPin, Droplets, Wind, ArrowUp, ArrowDown, Star, Columns2 } from "lucide-react";
import HeroArt from "./HeroArt";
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
    <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-sm backdrop-blur-xl">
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
  const { current: c, daily } = data;
  const today = daily[0];
  const tip = advice(data, lang);
  const displayName = lang === "en" && city.enName ? city.enName : city.name;
  const place = [city.region && city.region !== city.name ? city.region : null, city.country]
    .filter(Boolean)
    .join(lang === "fa" ? "، " : ", ");

  return (
    <section className="relative grid items-center gap-2 py-4 md:grid-cols-[1.15fr_0.85fr] md:py-6">
      {/* text side */}
      <div className="animate-fade-up relative z-10">
        <div className="flex flex-wrap items-center gap-2 text-sm text-white/85">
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

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-x-2 text-4xl font-extrabold tracking-tight md:text-6xl">
            <MapPin className="h-8 w-8 md:h-11 md:w-11" style={{ color: palette.accent }} />
            {displayName}
          </h2>
          <button
            onClick={onTogglePin}
            title={lang === "fa" ? "پین کردن شهر" : "Pin City"}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition",
              isPinned
                ? "border-amber-300/60 bg-amber-400/25 text-amber-200"
                : "border-white/20 bg-white/10 text-white/80 hover:bg-white/20",
            )}
          >
            <Star className={cn("h-4 w-4", isPinned && "fill-amber-300 text-amber-300")} />
            {isPinned ? (lang === "fa" ? "پین‌شده" : "Pinned") : lang === "fa" ? "پین شهر" : "Pin"}
          </button>
          <button
            onClick={onCompareClick}
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-xl transition hover:bg-white/20"
          >
            <Columns2 className="h-4 w-4 text-sky-300" />
            {lang === "fa" ? "مقایسه با شهر دیگر" : "Compare City"}
          </button>
        </div>

        {place && <p className="mt-1 text-white/70">{place}</p>}

        <div
          dir="ltr"
          className={cn(
            "mt-2 flex items-start gap-1",
            lang === "fa" ? "justify-end text-right md:justify-start md:text-left" : "justify-start text-left",
          )}
          style={{ lineHeight: 0.9 }}
        >
          <span
            className="bg-linear-to-b from-white via-white to-white/25 bg-clip-text font-thin text-transparent drop-shadow-[0_8px_30px_rgba(0,0,0,0.15)]"
            style={{ fontSize: "clamp(7rem, 22vw, 13.5rem)", letterSpacing: "-0.04em", fontWeight: 200 }}
          >
            {temp(c.temperature, unit, lang).replace("°", "")}
          </span>
          <span
            className="mt-6 font-light md:mt-10"
            style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", color: palette.accent }}
          >
            °
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="text-3xl font-bold md:text-4xl">{describe(c.code, lang)}</p>
          <p className="text-white/75">
            {lang === "fa" ? "احساس واقعی" : "Feels like"} {temp(c.feelsLike, unit, lang)}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Chip>
            <ArrowUp className="h-4 w-4 text-rose-200" />
            {temp(today.max, unit, lang)}
          </Chip>
          <Chip>
            <ArrowDown className="h-4 w-4 text-sky-200" />
            {temp(today.min, unit, lang)}
          </Chip>
          <Chip>
            <Droplets className="h-4 w-4 text-sky-200" />
            {lang === "fa" ? "بارش" : "Rain"} {formatNum(today.rainChance, lang)}
            {lang === "fa" ? "٪" : "%"}
          </Chip>
          <Chip>
            <Wind className="h-4 w-4 text-emerald-200" />
            {formatWind(c.windSpeed, windUnit, lang)} {windUnit === "kmh" ? "km/h" : "m/s"}
          </Chip>
        </div>

        <div
          className="mt-6 inline-flex max-w-full items-center gap-3 rounded-2xl border border-white/25 bg-white/15 py-2.5 pl-5 pr-3 backdrop-blur-xl"
          style={{ boxShadow: `0 0 40px -12px ${palette.accent}` }}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-2xl">
            {tip.emoji}
          </span>
          <span className="text-sm font-medium leading-6 md:text-base">{tip.text}</span>
        </div>
      </div>

      {/* art side */}
      <div className="relative mx-auto aspect-square w-[80%] max-w-[430px] md:w-full">
        <div className="animate-fade-in h-full w-full" key={`${c.code}-${c.isDay}`}>
          <HeroArt code={c.code} isDay={c.isDay} />
        </div>
      </div>
    </section>
  );
}
