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
      <div className="no-scrollbar -mx-2 overflow-x-auto px-2 pb-1">
        <div className="grid min-w-[640px] grid-cols-7 gap-2.5">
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
      </div>
    </Card>
  );
}
