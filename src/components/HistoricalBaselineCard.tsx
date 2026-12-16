import { useEffect, useState } from "react";
import { History } from "lucide-react";
import Card from "./Card";
import {
  City,
  HistoricalComparison,
  Lang,
  Palette,
  Unit,
  fetchHistoricalBaseline,
  formatNum,
  temp,
} from "../lib/weather";
import { cn } from "../utils/cn";

export default function HistoricalBaselineCard({
  city,
  todayTemp,
  unit,
  lang,
  palette,
}: {
  city: City;
  todayTemp: number;
  unit: Unit;
  lang: Lang;
  palette: Palette;
}) {
  const [hist, setHist] = useState<HistoricalComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const isFa = lang === "fa";

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    fetchHistoricalBaseline(city.latitude, city.longitude, todayTemp, ctrl.signal)
      .then((res) => {
        setHist(res);
        setLoading(false);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [city.latitude, city.longitude, todayTemp]);

  if (loading && !hist) {
    return (
      <Card
        title={isFa ? "مقایسه دمای امروز با آرشیو تاریخی همین روز" : "Today vs. Historical Climate Baseline"}
        icon={<History className="h-4 w-4" style={{ color: palette.accent }} />}
        delay={250}
      >
        <div className="h-24 animate-pulse rounded-2xl bg-white/10" />
      </Card>
    );
  }

  if (!hist) return null;

  const warmer = hist.deltaToday > 0.4;
  const colder = hist.deltaToday < -0.4;
  const absDelta = Math.abs(hist.deltaToday);
  const headline = isFa
    ? warmer
      ? `امروز ${formatNum(absDelta, lang, 1)} درجه گرم‌تر از میانگین تاریخی همین روز است.`
      : colder
        ? `امروز ${formatNum(absDelta, lang, 1)} درجه سردتر از میانگین تاریخی همین روز است.`
        : "دمای امروز کاملاً منطبق بر میانگین تاریخی این تاریخ است."
    : warmer
      ? `Today is ${absDelta}°C warmer than the historical average for this date.`
      : colder
        ? `Today is ${absDelta}°C cooler than the historical average for this date.`
        : "Today's temperature matches the historical baseline for this date.";

  const allVals = [...hist.yearlyPoints.map((p) => p.meanTemp), todayTemp];
  const minV = Math.min(...allVals) - 2;
  const maxV = Math.max(...allVals) + 2;
  const span = maxV - minV || 1;

  return (
    <Card
      title={isFa ? "آب‌وهوا نسبت به همیشه (آرشیو تاریخی)" : "Weather vs. Historical Baseline"}
      icon={<History className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={250}
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="text-base sm:text-lg font-extrabold text-white">{headline}</div>
          <p className="text-xs text-white/75">
            {isFa
              ? `میانگین ${formatNum(hist.yearsSampled, lang)} سال گذشته در همین تاریخ: ${temp(hist.historicalMean, unit, lang)} (بازه ثبت‌شده: ${temp(hist.historicalMin, unit, lang)} تا ${temp(hist.historicalMax, unit, lang)})`
              : `${hist.yearsSampled}-year historical mean on this date: ${temp(hist.historicalMean, unit, lang)} (Range: ${temp(hist.historicalMin, unit, lang)} to ${temp(hist.historicalMax, unit, lang)})`}
          </p>
        </div>

        {/* Multi-year Bar Chart + Today */}
        <div className="flex items-end gap-2 pt-2" dir="ltr">
          {hist.yearlyPoints.map((pt) => {
            const pct = Math.max(15, ((pt.meanTemp - minV) / span) * 100);
            return (
              <div key={pt.year} className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-white/70">{Math.round(pt.meanTemp)}°</span>
                <div className="flex h-16 w-6 items-end rounded-lg bg-white/10 p-0.5">
                  <div className="w-full rounded-md bg-white/40" style={{ height: `${pct}%` }} />
                </div>
                <span className="text-[9px] text-white/55">{pt.year.slice(2)}</span>
              </div>
            );
          })}
          {/* Today bar */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-bold text-amber-300">{Math.round(todayTemp)}°</span>
            <div className="flex h-16 w-7 items-end rounded-lg bg-white/15 p-0.5">
              <div
                className={cn(
                  "w-full rounded-md",
                  warmer ? "bg-amber-400" : colder ? "bg-sky-300" : "bg-emerald-300",
                )}
                style={{ height: `${Math.max(18, ((todayTemp - minV) / span) * 100)}%` }}
              />
            </div>
            <span className="text-[9px] font-bold text-amber-300">{isFa ? "امروز" : "Now"}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
