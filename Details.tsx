import { ReactNode } from "react";
import { Wind, Droplets, Gauge, Sun, Sunrise, Sunset, Cloud, CloudRain, ShieldAlert } from "lucide-react";
import Card from "./Card";
import {
  Lang,
  Palette,
  WeatherData,
  WindUnit,
  aqiInfo,
  formatNum,
  formatWind,
  hhmm,
  humidityLabel,
  uvLabel,
  windDirectionName,
} from "../lib/weather";

function Ring({
  value,
  size = 112,
  color,
  children,
}: {
  value: number;
  size?: number;
  color: string;
  children: ReactNode;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(Math.min(100, Math.max(0, value)) / 100) * circ} ${circ}`}
          style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

const ic = "h-4 w-4";

function AirQualityCard({ data, lang }: { data: WeatherData; lang: Lang }) {
  const aq = data.airQuality;
  const isFa = lang === "fa";
  if (!aq) return null;
  const info = aqiInfo(aq.aqi, lang);
  const pct = Math.min(100, (aq.aqi / 300) * 100);

  return (
    <Card title={isFa ? "شاخص کیفیت هوا (AQI)" : "Air Quality Index (AQI)"} icon={<ShieldAlert className={ic} />} delay={230} className="col-span-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black" style={{ color: info.color }}>
              {formatNum(aq.aqi, lang)}
            </span>
            <span
              className="rounded-full px-3 py-1 text-xs font-bold text-slate-950"
              style={{ background: info.color }}
            >
              {info.label}
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${Math.max(6, pct)}%`, background: info.color }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-center">
            <div className="text-white/60">PM2.5</div>
            <div className="mt-1 text-sm font-bold">{formatNum(aq.pm2_5, lang, 1)}</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-center">
            <div className="text-white/60">PM10</div>
            <div className="mt-1 text-sm font-bold">{formatNum(aq.pm10, lang, 1)}</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-center">
            <div className="text-white/60">O₃</div>
            <div className="mt-1 text-sm font-bold">{formatNum(aq.ozone, lang)}</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-center">
            <div className="text-white/60">NO₂</div>
            <div className="mt-1 text-sm font-bold">{formatNum(aq.no2, lang)}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function SunPath({ data, palette, lang }: { data: WeatherData; palette: Palette; lang: Lang }) {
  const isFa = lang === "fa";
  const today = data.daily[0];
  const now = Date.parse(data.current.time);
  const sr = Date.parse(today.sunrise);
  const ss = Date.parse(today.sunset);
  const raw = (now - sr) / (ss - sr);
  const isUp = raw >= 0 && raw <= 1;
  const p = Math.min(1, Math.max(0, raw));

  const cx = 150;
  const cy = 130;
  const R = 112;
  const x = cx - R * Math.cos(Math.PI * p);
  const y = cy - R * Math.sin(Math.PI * p);

  const dayMin = Math.round((ss - sr) / 60000);
  const leftMin = Math.round((ss - now) / 60000);
  const fmt = (m: number) =>
    isFa
      ? `${formatNum(Math.floor(m / 60), lang)} ساعت و ${formatNum(m % 60, lang)} دقیقه`
      : `${Math.floor(m / 60)}h ${m % 60}m`;

  return (
    <Card title={isFa ? "مسیر خورشید" : "Sun Trajectory"} icon={<Sun className={ic} />} className="col-span-2" delay={250}>
      <div dir="ltr">
        <svg viewBox="0 0 300 150" className="w-full">
          <defs>
            <linearGradient id="sun-path" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fb923c" />
              <stop offset="0.5" stopColor="#fde047" />
              <stop offset="1" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <path
            d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,.28)"
            strokeWidth="2"
            strokeDasharray="3 7"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
            fill="none"
            stroke="url(#sun-path)"
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${isUp ? p : raw > 1 ? 1 : 0} 1`}
            opacity={isUp ? 1 : 0.5}
          />
          <line x1="10" y1={cy} x2="290" y2={cy} stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
          {isUp ? (
            <g>
              <circle cx={x} cy={y} r="26" fill="#fde047" opacity="0.2" />
              <circle cx={x} cy={y} r="15" fill="#fde047" opacity="0.35" />
              <circle cx={x} cy={y} r="9" fill="#fff7c2" stroke="#fbbf24" strokeWidth="3" />
            </g>
          ) : (
            <g opacity="0.8">
              <circle cx={raw > 1 ? cx + R : cx - R} cy={cy} r="6" fill="#c7d2fe" />
            </g>
          )}
          <circle cx={cx - R} cy={cy} r="4" fill="#fb923c" />
          <circle cx={cx + R} cy={cy} r="4" fill="#f472b6" />
        </svg>
        <div className="-mt-1 flex justify-between text-sm">
          <div className="flex items-center gap-2">
            <Sunrise className="h-5 w-5 text-orange-300" />
            <div>
              <div className="text-[11px] text-white/60">{isFa ? "طلوع" : "Sunrise"}</div>
              <div className="font-semibold">{hhmm(today.sunrise, lang)}</div>
            </div>
          </div>
          <div className="text-center" dir={isFa ? "rtl" : "ltr"}>
            <div className="text-[11px] text-white/60">
              {isUp ? (isFa ? "تا غروب" : "Until Sunset") : isFa ? "طول روز" : "Daylight"}
            </div>
            <div className="text-xs font-medium" style={{ color: palette.accent }}>
              {fmt(isUp ? leftMin : dayMin)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-left">
              <div className="text-[11px] text-white/60">{isFa ? "غروب" : "Sunset"}</div>
              <div className="font-semibold">{hhmm(today.sunset, lang)}</div>
            </div>
            <Sunset className="h-5 w-5 text-pink-300" />
          </div>
        </div>
      </div>
    </Card>
  );
}

function Compass({
  data,
  palette,
  windUnit,
  lang,
}: {
  data: WeatherData;
  palette: Palette;
  windUnit: WindUnit;
  lang: Lang;
}) {
  const c = data.current;
  const isFa = lang === "fa";
  return (
    <Card title={isFa ? "باد" : "Wind"} icon={<Wind className={ic} />} className="col-span-2 sm:col-span-1" delay={300}>
      <div className="relative mx-auto h-40 w-40" dir="ltr">
        <svg viewBox="0 0 160 160" className="h-full w-full">
          <circle cx="80" cy="80" r="74" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.2)" />
          {Array.from({ length: 36 }).map((_, i) => {
            const major = i % 9 === 0;
            return (
              <line
                key={i}
                x1="80"
                y1="8"
                x2="80"
                y2={major ? 20 : 14}
                stroke={major ? "#fff" : "rgba(255,255,255,.4)"}
                strokeWidth={major ? 2 : 1}
                transform={`rotate(${i * 10} 80 80)`}
              />
            );
          })}
          {[
            ["N", 80, 33],
            ["E", 134, 84],
            ["S", 80, 137],
            ["W", 26, 84],
          ].map(([l, x, y]) => (
            <text
              key={l as string}
              x={x as number}
              y={y as number}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill={l === "N" ? palette.accent : "rgba(255,255,255,.7)"}
            >
              {l}
            </text>
          ))}
          <g
            style={{
              transform: `rotate(${c.windDirection + 180}deg)`,
              transformOrigin: "80px 80px",
              transition: "transform 1.2s cubic-bezier(.2,.8,.2,1)",
            }}
          >
            <polygon points="80,26 90,80 80,72 70,80" fill={palette.accent} />
            <polygon points="80,134 88,80 80,86 72,80" fill="rgba(255,255,255,.35)" />
          </g>
          <circle cx="80" cy="80" r="26" fill="rgba(10,15,40,.55)" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold leading-none">{formatWind(c.windSpeed, windUnit, lang)}</span>
          <span className="text-[10px] text-white/70">{windUnit === "kmh" ? "km/h" : "m/s"}</span>
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-white/70">
        {isFa
          ? `از ${windDirectionName(c.windDirection, lang)} · وزش تا ${formatWind(c.windGusts, windUnit, lang)}`
          : `From ${windDirectionName(c.windDirection, lang)} · Gusts ${formatWind(c.windGusts, windUnit, lang)}`}
      </p>
    </Card>
  );
}

function Humidity({ data, lang }: { data: WeatherData; lang: Lang }) {
  const h = data.current.humidity;
  const isFa = lang === "fa";
  return (
    <Card title={isFa ? "رطوبت" : "Humidity"} icon={<Droplets className={ic} />} delay={350}>
      <Ring value={h} color="#7dd3fc">
        <span className="text-2xl font-bold leading-none">
          {formatNum(h, lang)}
          {isFa ? "٪" : "%"}
        </span>
        <span className="mt-1 text-[11px] text-white/70">{humidityLabel(h, lang)}</span>
      </Ring>
    </Card>
  );
}

function Uv({ data, lang }: { data: WeatherData; lang: Lang }) {
  const uv = data.daily[0].uv;
  const isFa = lang === "fa";
  const level = Math.min(11, Math.round(uv));
  const colors = [
    "#34d399",
    "#4ade80",
    "#a3e635",
    "#facc15",
    "#fbbf24",
    "#fb923c",
    "#f97316",
    "#ef4444",
    "#ef4444",
    "#dc2626",
    "#c026d3",
    "#a21caf",
  ];
  return (
    <Card title={isFa ? "شاخص UV" : "UV Index"} icon={<Sun className={ic} />} delay={400}>
      <div className="text-4xl font-bold leading-none">{formatNum(Math.round(uv), lang)}</div>
      <div className="mt-1 text-sm text-white/75">{uvLabel(uv, lang)}</div>
      <div className="mt-4 flex gap-[3px]" dir="ltr">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="h-6 flex-1 rounded-full"
            style={{
              background: i <= level ? colors[i] : "rgba(255,255,255,.14)",
              boxShadow: i === level ? `0 0 12px ${colors[i]}` : undefined,
              transform: i === level ? "scaleY(1.3)" : undefined,
            }}
          />
        ))}
      </div>
    </Card>
  );
}

function Pressure({ data, lang }: { data: WeatherData; lang: Lang }) {
  const v = data.current.pressure;
  const isFa = lang === "fa";
  const pct = Math.min(1, Math.max(0, (v - 980) / 60));
  const ang = -90 + pct * 180;
  const label = v < 1005 ? (isFa ? "پایین" : "Low") : v > 1022 ? (isFa ? "بالا" : "High") : isFa ? "نرمال" : "Normal";
  return (
    <Card title={isFa ? "فشار هوا" : "Pressure"} icon={<Gauge className={ic} />} delay={450}>
      <div dir="ltr" className="relative mx-auto w-full max-w-[160px]">
        <svg viewBox="0 0 120 72" className="w-full">
          <path d="M 12 62 A 48 48 0 0 1 108 62" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="9" strokeLinecap="round" />
          <path
            d="M 12 62 A 48 48 0 0 1 108 62"
            fill="none"
            stroke="#c4b5fd"
            strokeWidth="9"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${pct} 1`}
          />
          <g transform={`rotate(${ang} 60 62)`}>
            <line x1="60" y1="62" x2="60" y2="24" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle cx="60" cy="62" r="5" fill="#fff" />
        </svg>
      </div>
      <div className="mt-1 text-center">
        <span className="text-xl font-bold">{formatNum(Math.round(v), lang)}</span>
        <span className="mx-1 text-xs text-white/70">hPa · {label}</span>
      </div>
    </Card>
  );
}

function Clouds({ data, lang }: { data: WeatherData; lang: Lang }) {
  const v = data.current.cloudCover;
  const isFa = lang === "fa";
  return (
    <Card title={isFa ? "پوشش ابر" : "Cloud Cover"} icon={<Cloud className={ic} />} delay={500}>
      <Ring value={v} color="#e2e8f0">
        <span className="text-2xl font-bold leading-none">
          {formatNum(v, lang)}
          {isFa ? "٪" : "%"}
        </span>
        <span className="mt-1 text-[11px] text-white/70">
          {v < 25 ? (isFa ? "آسمان باز" : "Clear") : v < 70 ? (isFa ? "نیمه ابری" : "Partly") : isFa ? "پوشیده" : "Overcast"}
        </span>
      </Ring>
    </Card>
  );
}

function Rain({ data, lang }: { data: WeatherData; lang: Lang }) {
  const t = data.daily[0];
  const isFa = lang === "fa";
  const fill = Math.min(100, (t.rainSum / 20) * 100);
  return (
    <Card title={isFa ? "بارش امروز" : "Today's Precipitation"} icon={<CloudRain className={ic} />} delay={550}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-4xl font-bold leading-none">{formatNum(t.rainSum, lang, 1)}</div>
          <div className="mt-1 text-sm text-white/75">{isFa ? "میلی‌متر" : "mm"}</div>
          <div className="mt-2 text-xs text-sky-200">
            {isFa ? `احتمال ${formatNum(t.rainChance, lang)}٪` : `Chance ${formatNum(t.rainChance, lang)}%`}
          </div>
        </div>
        <div className="relative h-20 w-8 overflow-hidden rounded-full border border-white/30 bg-white/10">
          <div
            className="absolute inset-x-0 bottom-0 bg-linear-to-t from-sky-400 to-cyan-200 transition-all duration-1000"
            style={{ height: `${Math.max(8, fill)}%` }}
          />
        </div>
      </div>
    </Card>
  );
}

export default function Details({
  data,
  palette,
  windUnit,
  lang,
}: {
  data: WeatherData;
  palette: Palette;
  windUnit: WindUnit;
  lang: Lang;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <AirQualityCard data={data} lang={lang} />
      <SunPath data={data} palette={palette} lang={lang} />
      <Compass data={data} palette={palette} windUnit={windUnit} lang={lang} />
      <Humidity data={data} lang={lang} />
      <Uv data={data} lang={lang} />
      <Pressure data={data} lang={lang} />
      <Clouds data={data} lang={lang} />
      <Rain data={data} lang={lang} />
    </div>
  );
}
