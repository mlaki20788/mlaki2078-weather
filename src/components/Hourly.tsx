import { useState } from "react";
import { Clock, Droplets, Layers } from "lucide-react";
import Card from "./Card";
import WeatherIcon from "./WeatherIcon";
import { Lang, Palette, Unit, WeatherData, formatNum, hourOnly, temp } from "../lib/weather";
import { cn } from "../utils/cn";

const COL = 72;
const H = 165;
const TOP = 42;
const BOTTOM = 20;

type MetricOverlay = "none" | "humidity" | "wind" | "pressure";

export default function Hourly({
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
  const [overlay, setOverlay] = useState<MetricOverlay>("humidity");

  const nowHour = data.current.time.slice(0, 13);
  let start = data.hourly.findIndex((h) => h.time.slice(0, 13) === nowHour);
  if (start < 0) start = 0;
  const items = data.hourly.slice(start, start + 24);
  const n = items.length;
  const W = n * COL;

  const temps = items.map((i) => i.temperature);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = max - min || 1;

  // Secondary metric values
  const secVals = items.map((i) =>
    overlay === "humidity" ? i.humidity : overlay === "wind" ? i.windSpeed : i.pressure,
  );
  const secMin = Math.min(...secVals);
  const secMax = Math.max(...secVals);
  const secRange = secMax - secMin || 1;

  const isRtl = lang === "fa";

  const pts = items.map((h, i) => ({
    x: isRtl ? W - (i * COL + COL / 2) : i * COL + COL / 2,
    y: TOP + (1 - (h.temperature - min) / range) * (H - TOP - BOTTOM),
  }));

  const secPts = items.map((_, i) => ({
    x: isRtl ? W - (i * COL + COL / 2) : i * COL + COL / 2,
    y: TOP + 10 + (1 - (secVals[i] - secMin) / secRange) * (H - TOP - BOTTOM - 10),
  }));

  const buildCurve = (points: { x: number; y: number }[]) => {
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const cx = (a.x + b.x) / 2;
      d += ` C ${cx} ${a.y}, ${cx} ${b.y}, ${b.x} ${b.y}`;
    }
    return d;
  };

  const line = buildCurve(pts);
  const secLine = buildCurve(secPts);
  const area = `${line} L ${pts[n - 1].x} ${H} L ${pts[0].x} ${H} Z`;

  const overlayButtons: { id: MetricOverlay; labelFa: string; labelEn: string; color: string }[] = [
    { id: "humidity", labelFa: "+ رطوبت", labelEn: "+ Humidity", color: "#38bdf8" },
    { id: "wind", labelFa: "+ باد", labelEn: "+ Wind", color: "#34d399" },
    { id: "pressure", labelFa: "+ فشار", labelEn: "+ Pressure", color: "#c084fc" },
    { id: "none", labelFa: "فقط دما", labelEn: "Temp Only", color: "#ffffff" },
  ];

  const activeColor = overlayButtons.find((b) => b.id === overlay)?.color ?? "#38bdf8";

  return (
    <Card
      title={lang === "fa" ? "نمودار تحلیلی ۲۴ ساعت آینده" : "24-Hour Multi-Layer Forecast"}
      icon={<Clock className="h-4 w-4" />}
      delay={150}
      action={
        <div className="flex flex-wrap items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-white/60" />
          {overlayButtons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setOverlay(btn.id)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition",
                overlay === btn.id
                  ? "bg-white text-slate-900 shadow"
                  : "bg-white/10 text-white/75 hover:bg-white/20",
              )}
            >
              {lang === "fa" ? btn.labelFa : btn.labelEn}
            </button>
          ))}
        </div>
      }
    >
      <div className="no-scrollbar -mx-2 overflow-x-auto px-2 pb-2">
        <div className="relative" style={{ width: W }} dir={isRtl ? "rtl" : "ltr"}>
          {/* "now" highlight */}
          <div
            className={cn(
              "absolute inset-y-0 rounded-2xl bg-white/12 ring-1 ring-white/25",
              isRtl ? "right-0" : "left-0",
            )}
            style={{ width: COL }}
          />

          {/* hours */}
          <div className="relative flex">
            {items.map((h, i) => (
              <div key={h.time} className="py-2 text-center text-xs text-white/75" style={{ width: COL }}>
                {i === 0 ? <b className="text-white">{lang === "fa" ? "اکنون" : "Now"}</b> : hourOnly(h.time, lang)}
              </div>
            ))}
          </div>

          {/* curve */}
          <div className="relative" style={{ height: H }}>
            <svg width={W} height={H} className="absolute left-0 top-0 overflow-visible">
              <defs>
                <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={palette.accent} stopOpacity="0.42" />
                  <stop offset="1" stopColor={palette.accent} stopOpacity="0" />
                </linearGradient>
                <linearGradient id="line-stroke" x1="1" y1="0" x2="0" y2="0">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor={palette.accent} />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#area-fill)" />

              {/* Secondary correlated curve */}
              {overlay !== "none" && (
                <path
                  d={secLine}
                  fill="none"
                  stroke={activeColor}
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.8"
                />
              )}

              <path
                d={line}
                fill="none"
                stroke="url(#line-stroke)"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 4px 10px ${palette.accent}66)` }}
              />
              {pts.map((p, i) => (
                <g key={i}>
                  {i === 0 && <circle cx={p.x} cy={p.y} r="11" fill={palette.accent} opacity="0.35" />}
                  <circle cx={p.x} cy={p.y} r={i === 0 ? 6 : 3.5} fill="#fff" stroke={palette.accent} strokeWidth="2" />
                </g>
              ))}
            </svg>
            {items.map((h, i) => (
              <div
                key={h.time}
                className="absolute text-center text-[15px] font-semibold"
                style={{ width: COL, left: pts[i].x - COL / 2, top: pts[i].y - 32 }}
              >
                {temp(h.temperature, unit, lang)}
              </div>
            ))}
          </div>

          {/* icons + rain + secondary value */}
          <div className="relative flex">
            {items.map((h, idx) => (
              <div key={h.time} className="flex flex-col items-center gap-1 pb-2 pt-1" style={{ width: COL }}>
                <WeatherIcon code={h.code} isDay={h.isDay} className="h-7 w-7" />
                <span className="flex items-center gap-0.5 text-[11px] text-sky-100/90">
                  <Droplets className="h-3 w-3" />
                  {formatNum(h.rainChance, lang)}
                  {lang === "fa" ? "٪" : "%"}
                </span>
                {overlay !== "none" && (
                  <span className="text-[10px] font-medium" style={{ color: activeColor }}>
                    {overlay === "humidity" && `${formatNum(secVals[idx], lang)}%`}
                    {overlay === "wind" && `${formatNum(secVals[idx], lang)} km/h`}
                    {overlay === "pressure" && `${formatNum(Math.round(secVals[idx]), lang)}`}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
