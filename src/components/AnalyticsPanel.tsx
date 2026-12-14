import { Activity, TrendingUp, TrendingDown, Minus, Sparkles, Compass, Thermometer } from "lucide-react";
import Card from "./Card";
import { Lang, Palette, Unit, WeatherData, formatNum, temp } from "../lib/weather";

export default function AnalyticsPanel({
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
  const a = data.analytics;
  const isFa = lang === "fa";

  const trendText =
    a.trendDirection === "warming"
      ? isFa
        ? `افزایشی (+${formatNum(a.slopePerHour, lang, 2)}°/ساعت)`
        : `Warming (+${a.slopePerHour}°/hr)`
      : a.trendDirection === "cooling"
        ? isFa
          ? `کاهشی (${formatNum(a.slopePerHour, lang, 2)}°/ساعت)`
          : `Cooling (${a.slopePerHour}°/hr)`
        : isFa
          ? "پایدار (نوسان کم)"
          : "Stable Trend";

  const anomalyLabel =
    Math.abs(a.anomalyScore) < 0.6
      ? isFa
        ? "نرمال فصلی"
        : "Normal Baseline"
      : a.anomalyScore >= 0.6
        ? isFa
          ? "گرم‌تر از میانگین هفته"
          : "Above Weekly Mean"
        : isFa
          ? "سردتر از میانگین هفته"
          : "Below Weekly Mean";

  return (
    <Card
      title={isFa ? "موتور تحلیل آماری و اقلیمی (Statistical Insights)" : "Statistical & Meteorological Insights"}
      icon={<Activity className="h-4 w-4" />}
      delay={200}
      action={
        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] text-white/80">
          {isFa ? "مدل رگرسیون خطی + Z-Score" : "OLS Regression + Z-Score"}
        </span>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. 12h Regression Trend */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div className="flex items-center justify-between text-xs text-white/65">
            <span>{isFa ? "روند دمایی ۱۲ ساعت آینده" : "12h Thermal Slope"}</span>
            {a.trendDirection === "warming" ? (
              <TrendingUp className="h-4 w-4 text-amber-300" />
            ) : a.trendDirection === "cooling" ? (
              <TrendingDown className="h-4 w-4 text-sky-300" />
            ) : (
              <Minus className="h-4 w-4 text-emerald-300" />
            )}
          </div>
          <div className="mt-2 text-lg font-bold">{trendText}</div>
          <div className="mt-1 text-[11px] text-white/60">
            {isFa
              ? `بازه ۲۴ ساعته: ${temp(a.min24h, unit, lang)} تا ${temp(a.max24h, unit, lang)} (σ = ${formatNum(a.stdDev24h, lang, 1)})`
              : `24h Range: ${temp(a.min24h, unit, lang)} to ${temp(a.max24h, unit, lang)} (σ = ${a.stdDev24h})`}
          </div>
        </div>

        {/* 2. Thermal Anomaly Z-Score */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div className="flex items-center justify-between text-xs text-white/65">
            <span>{isFa ? "شاخص ناهنجاری دمایی (Z-Score)" : "Thermal Anomaly (Z-Score)"}</span>
            <Thermometer className="h-4 w-4 text-rose-300" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold" dir="ltr">
              {a.anomalyScore > 0 ? `+${formatNum(a.anomalyScore, lang, 2)}` : formatNum(a.anomalyScore, lang, 2)}σ
            </span>
            <span className="text-xs font-medium text-white/80">{anomalyLabel}</span>
          </div>
          <div className="mt-1 text-[11px] text-white/60">
            {isFa
              ? `نقطه شبنم (Dew Point): ${temp(a.dewPoint, unit, lang)}`
              : `Magnus Dew Point: ${temp(a.dewPoint, unit, lang)}`}
          </div>
        </div>

        {/* 3. Thermal Comfort Score */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div className="flex items-center justify-between text-xs text-white/65">
            <span>{isFa ? "شاخص آسایش حرارتی" : "Thermal Comfort Index"}</span>
            <Sparkles className="h-4 w-4" style={{ color: palette.accent }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold">
              {formatNum(a.comfortScore, lang)}
              <span className="text-sm font-normal text-white/60">/100</span>
            </span>
            <span className="text-xs text-emerald-300">
              {a.comfortScore >= 75
                ? isFa
                  ? "ایده‌آل"
                  : "Optimal"
                : a.comfortScore >= 50
                  ? isFa
                    ? "قابل قبول"
                    : "Fair"
                  : isFa
                    ? "نامطلوب"
                    : "Harsh"}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${a.comfortScore}%`, background: palette.accent }}
            />
          </div>
        </div>

        {/* 4. Pearson Correlation & Best Window */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div className="flex items-center justify-between text-xs text-white/65">
            <span>{isFa ? "همبستگی دما-رطوبت (Pearson r)" : "Temp-Humidity Correlation"}</span>
            <Compass className="h-4 w-4 text-cyan-300" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold" dir="ltr">
              r = {formatNum(a.correlationTempHumidity, lang, 2)}
            </span>
            <span className="text-[11px] text-white/70">
              {a.correlationTempHumidity < -0.5
                ? isFa
                  ? "معکوس قوی"
                  : "Strong Inverse"
                : isFa
                  ? "ملایم"
                  : "Moderate"}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-sky-200">
            {isFa ? `بهترین زمان فعالیت بیرون: ${a.bestOutdoorWindow}` : `Best Outdoor Window: ${a.bestOutdoorWindow}`}
          </div>
        </div>
      </div>
    </Card>
  );
}
