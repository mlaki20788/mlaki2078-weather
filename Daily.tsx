import { CalendarDays, Droplets } from "lucide-react";
import Card from "./Card";
import WeatherIcon from "./WeatherIcon";
import { Lang, Unit, WeatherData, describe, formatNum, persianDate, temp, weekday } from "../lib/weather";

export default function Daily({ data, unit, lang }: { data: WeatherData; unit: Unit; lang: Lang }) {
  const isFa = lang === "fa";
  const min = Math.min(...data.daily.map((d) => d.min));
  const max = Math.max(...data.daily.map((d) => d.max));
  const range = max - min || 1;

  return (
    <Card title={isFa ? "پیش‌بینی ۷ روز آینده" : "7-Day Forecast"} icon={<CalendarDays className="h-4 w-4" />} delay={600}>
      {/* Mobile Native Vertical List (No horizontal scroll needed on phone) */}
      <div className="flex flex-col gap-2 md:hidden">
        {data.daily.map((d, i) => {
          const leftPct = ((d.min - min) / range) * 100;
          const widthPct = Math.max(12, ((d.max - d.min) / range) * 100);
          return (
            <div
              key={d.date}
              className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 ${
                i === 0 ? "bg-white/18 ring-1 ring-white/30" : "bg-white/[0.06]"
              }`}
            >
              <div className="w-24 shrink-0">
                <div className="text-xs font-bold">{i === 0 ? (isFa ? "امروز" : "Today") : weekday(d.date, lang)}</div>
                <div className="text-[10px] text-white/60">{persianDate(d.date, lang)}</div>
              </div>

              <div className="flex items-center gap-1.5">
                <WeatherIcon code={d.code} className="h-6 w-6" />
                {d.rainChance > 0 && (
                  <span className="flex items-center text-[10px] font-medium text-sky-200">
                    <Droplets className="h-2.5 w-2.5" />
                    {formatNum(d.rainChance, lang)}
                    {isFa ? "٪" : "%"}
                  </span>
                )}
              </div>

              <div className="flex flex-1 items-center justify-end gap-2 max-w-[140px]" dir="ltr">
                <span className="w-7 text-right text-xs text-white/65">{temp(d.min, unit, lang)}</span>
                <div className="relative h-1.5 flex-1 rounded-full bg-white/15">
                  <div
                    className="absolute inset-y-0 rounded-full bg-linear-to-r from-sky-300 via-orange-400 to-amber-300"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>
                <span className="w-7 text-left text-xs font-bold">{temp(d.max, unit, lang)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop 7-Column Grid */}
      <div className="hidden md:grid md:grid-cols-7 md:gap-2.5">
        {data.daily.map((d, i) => {
          const bottom = ((d.min - min) / range) * 100;
          const height = Math.max(10, ((d.max - d.min) / range) * 100);
          return (
            <div
              key={d.date}
              className={`flex flex-col items-center rounded-3xl px-1 py-4 text-center transition hover:bg-white/15 ${
                i === 0 ? "bg-white/20 ring-1 ring-white/30" : "bg-white/[0.06]"
              }`}
            >
              <div className="text-sm font-bold">{i === 0 ? (isFa ? "امروز" : "Today") : weekday(d.date, lang)}</div>
              <div className="text-[11px] text-white/60">{persianDate(d.date, lang)}</div>

              <WeatherIcon code={d.code} className="my-3 h-9 w-9" />

              <div className="text-lg font-semibold">{temp(d.max, unit, lang)}</div>

              <div className="relative my-2 h-28 w-2.5 rounded-full bg-white/15">
                <div
                  className="absolute inset-x-0 rounded-full bg-linear-to-b from-amber-300 via-orange-400 to-sky-300 shadow-[0_0_14px_rgba(251,191,36,0.5)]"
                  style={{ bottom: `${bottom}%`, height: `${height}%` }}
                />
              </div>

              <div className="text-base text-white/70">{temp(d.min, unit, lang)}</div>

              <div className="mt-3 flex items-center gap-0.5 rounded-full bg-sky-400/20 px-2 py-0.5 text-[11px] text-sky-100">
                <Droplets className="h-3 w-3" />
                {formatNum(d.rainChance, lang)}
                {isFa ? "٪" : "%"}
              </div>
              <div className="mt-2 hidden h-8 px-1 text-[10.5px] leading-4 text-white/60 lg:block">
                {describe(d.code, lang)}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
