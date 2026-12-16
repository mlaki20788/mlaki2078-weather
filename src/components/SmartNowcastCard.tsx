import { useState } from "react";
import { CloudRain, HelpCircle, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import Card from "./Card";
import {
  Lang,
  Palette,
  Unit,
  WeatherData,
  buildSmartNarrative,
  computeMinutelyNowcast,
  formatNum,
} from "../lib/weather";
import { cn } from "../utils/cn";

export default function SmartNowcastCard({
  data,
  unit,
  lang,
  palette,
}: {
  data: WeatherData;
  unit: Unit;
  lang: Lang;
  palette: Palette;
}) {
  const [whyOpen, setWhyOpen] = useState(false);
  const isFa = lang === "fa";
  const nowcast = computeMinutelyNowcast(data, lang);
  const narrative = buildSmartNarrative(data, unit, lang);
  const maxMm = Math.max(...nowcast.bars.map((b) => b.mm), 0.5);

  return (
    <Card
      title={isFa ? "پیش‌بینی دقیقه‌به‌دقیقه بارش و خلاصه هوشمند" : "Minutely Precipitation Nowcast & Smart Summary"}
      icon={<Sparkles className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={150}
    >
      <div className="space-y-4">
        {/* Minutely Precipitation Banner + 15-min Bar Timeline */}
        <div
          className={cn(
            "rounded-2xl border p-3.5 sm:p-4",
            nowcast.hasRain
              ? "border-sky-300/40 bg-linear-to-r from-sky-500/25 via-cyan-500/15 to-indigo-500/15"
              : "border-white/15 bg-white/[0.06]",
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                nowcast.hasRain ? "bg-sky-400/25 text-sky-200" : "bg-white/15 text-white/80",
              )}
            >
              <CloudRain className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="text-sm sm:text-base font-extrabold text-white">{nowcast.headline}</div>
              <p className="mt-0.5 text-xs text-white/75">{nowcast.subtext}</p>
            </div>
          </div>

          {/* 15-minute Bars */}
          {nowcast.bars.length > 0 && (
            <div className="mt-3.5 grid grid-cols-12 items-end gap-1.5 pt-2" dir="ltr">
              {nowcast.bars.map((b, idx) => {
                const hPct = b.mm > 0 ? Math.max(18, (b.mm / maxMm) * 100) : Math.max(8, b.prob * 0.4);
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-full items-end justify-center rounded-md bg-white/10 p-0.5">
                      <div
                        className={cn(
                          "w-full rounded-sm transition-all duration-500",
                          b.mm > 0 ? "bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.7)]" : "bg-white/25",
                        )}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-white/65">{idx % 2 === 0 ? b.label : ""}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Smart Summary + Interactive "Why?" Button */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-3.5 sm:p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs sm:text-sm leading-6 text-white/90">{narrative.summary}</p>
            <button
              onClick={() => setWhyOpen((o) => !o)}
              className="flex shrink-0 items-center justify-center gap-1.5 self-start sm:self-center rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-white/20"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{isFa ? "چرا؟" : "Why?"}</span>
              {whyOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {whyOpen && (
            <div className="mt-3 border-t border-white/15 pt-3 text-xs leading-5 text-white/80">
              <div className="font-bold text-amber-200">{narrative.whyTitle}</div>
              <ul className="mt-1.5 list-disc space-y-1 ps-4">
                {narrative.whyReasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
