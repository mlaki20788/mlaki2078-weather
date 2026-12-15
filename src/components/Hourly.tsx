import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import Card from "./Card";
import WeatherIcon from "./WeatherIcon";
import { Lang, Palette, Unit, WeatherData, formatNum, formatWind, hourOnly, temp, toUnit } from "../lib/weather";
import { cn } from "../utils/cn";

type OverlayLayer = "none" | "humidity" | "wind" | "pressure";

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
  const [layer, setLayer] = useState<OverlayLayer>("none");
  const isFa = lang === "fa";

  const slice = useMemo(() => {
    const nowHour = data.current.time.slice(0, 13);
    let idx = data.hourly.findIndex((h) => h.time.slice(0, 13) === nowHour);
    if (idx < 0) idx = 0;
    return data.hourly.slice(idx, idx + 24);
  }, [data]);

  const W = 1280;
  const H = 160;
  const padX = 28;
  const padTop = 36;
  const padBot = 24;

  const vals = slice.map((h) => toUnit(h.temperature, unit));
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;

  const pts = slice.map((h, i) => {
    const x = padX + (i / Math.max(1, slice.length - 1)) * (W - padX * 2);
    const y = padTop + (1 - (vals[i] - min) / span) * (H - padTop - padBot);
    return { x, y, h };
  });

  // Smooth cubic bezier path
  let lineD = "";
  pts.forEach((p, i) => {
    if (i === 0) {
      lineD += `M ${p.x} ${p.y}`;
    } else {
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      lineD += ` C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    }
  });
  const areaD = pts.length ? `${lineD} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z` : "";

  // Secondary layer path
  const secVals = slice.map((h) =>
    layer === "humidity" ? h.humidity : layer === "wind" ? h.windSpeed : h.pressure,
  );
  const secMin = Math.min(...secVals);
  const secMax = Math.max(...secVals);
  const secSpan = secMax - secMin || 1;
  const secPts = pts.map((p, i) => ({
    x: p.x,
    y: padTop + 10 + (1 - (secVals[i] - secMin) / secSpan) * (H - padTop - padBot - 14),
  }));
  const secD = secPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  const layers: { id: OverlayLayer; label: string }[] = [
    { id: "none", label: isFa ? "فقط دما" : "Temp Only" },
    { id: "humidity", label: isFa ? "رطوبت" : "Humidity" },
    { id: "wind", label: isFa ? "سرعت باد" : "Wind" },
    { id: "pressure", label: isFa ? "فشار هوا" : "Pressure" },
  ];

  return (
    <Card
      title={isFa ? "نمودار چندلایه ۲۴ ساعت آینده" : "24-Hour Multi-Layer Forecast"}
      icon={<Clock className="h-4 w-4" />}
      delay={220}
      action={
        <div className="flex flex-wrap gap-1 rounded-full border border-white/15 bg-white/10 p-0.5 text-[11px]">
          {layers.map((l) => (
            <button
              key={l.id}
              onClick={() => setLayer(l.id)}
              className={cn(
                "rounded-full px-2.5 py-0.5 font-medium transition",
                layer === l.id ? "bg-white text-slate-900 shadow" : "text-white/75 hover:text-white",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="no-scrollbar -mx-2 overflow-x-auto px-2" dir="ltr">
        <div className="min-w-[1050px]">
          {/* Hours & icons */}
          <div className="grid grid-cols-24 text-center text-[11px] text-white/75">
            {slice.map((h, i) => (
              <div key={h.time} className="flex flex-col items-center gap-1">
                <span className={cn("font-semibold", i === 0 && "text-amber-300")}>
                  {i === 0 ? (isFa ? "اکنون" : "Now") : hourOnly(h.time, lang)}
                </span>
                <WeatherIcon code={h.code} isDay={h.isDay} className="h-5 w-5" />
              </div>
            ))}
          </div>

          {/* SVG Curve */}
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-40 w-full overflow-visible">
            <defs>
              <linearGradient id="temp-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
              </linearGradient>
            </defs>

            {areaD && <path d={areaD} fill="url(#temp-area)" />}
            {lineD && (
              <path
                d={lineD}
                fill="none"
                stroke={palette.accent}
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 8px ${palette.accent})` }}
              />
            )}

            {layer !== "none" && secD && (
              <path
                d={secD}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="5 5"
                opacity="0.9"
              />
            )}

            {pts.map((p, i) => (
              <g key={p.h.time}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={i === 0 ? 5.5 : 3.5}
                  fill={i === 0 ? "#ffffff" : palette.accent}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                <text
                  x={p.x}
                  y={p.y - 11}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {temp(p.h.temperature, unit, lang)}
                </text>
              </g>
            ))}
          </svg>

          {/* Bottom metrics row */}
          <div className="grid grid-cols-24 text-center text-[10px] text-sky-200/85">
            {slice.map((h) => (
              <div key={h.time}>
                {layer === "humidity"
                  ? `${formatNum(h.humidity, lang)}%`
                  : layer === "wind"
                    ? `${formatWind(h.windSpeed, "kmh", lang)}`
                    : layer === "pressure"
                      ? `${formatNum(Math.round(h.pressure), lang)}`
                      : h.rainChance > 0
                        ? `${formatNum(h.rainChance, lang)}%`
                        : "—"}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
