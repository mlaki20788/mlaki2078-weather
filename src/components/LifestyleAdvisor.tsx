import { Shirt, Car, Dumbbell, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import Card from "./Card";
import { Lang, Palette, WeatherData, computeLifestyleInsights } from "../lib/weather";

export default function LifestyleAdvisor({
  data,
  lang,
  palette,
}: {
  data: WeatherData;
  lang: Lang;
  palette: Palette;
}) {
  const isFa = lang === "fa";
  const life = computeLifestyleInsights(data, lang);

  return (
    <Card
      title={isFa ? "دستیار هوشمند روزانه و سبک زندگی" : "Smart Daily Lifestyle & Outfit Advisor"}
      icon={<Shirt className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={180}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {/* Outfit */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div>
            <div className="flex items-center justify-between text-xs text-white/65">
              <span>{isFa ? "پیشنهاد پوشش امروز" : "Recommended Outfit"}</span>
              <Shirt className="h-4 w-4 text-sky-300" />
            </div>
            <div className="mt-2 text-base font-bold text-white">{life.outfitTitle}</div>
          </div>
          <p className="mt-2 text-xs leading-5 text-white/70">{life.outfitDesc}</p>
        </div>

        {/* Car Wash */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div>
            <div className="flex items-center justify-between text-xs text-white/65">
              <span>{isFa ? "شاخص شست‌وشوی خودرو" : "Car Wash Index"}</span>
              <Car className="h-4 w-4 text-amber-300" />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-base font-bold">
              {life.carWashStatus === "great" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
              {life.carWashStatus === "fair" && <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />}
              {life.carWashStatus === "avoid" && <XCircle className="h-4 w-4 shrink-0 text-rose-400" />}
              <span>{life.carWashTitle}</span>
            </div>
          </div>
          <p className="mt-2 text-xs leading-5 text-white/70">{life.carWashDesc}</p>
        </div>

        {/* Outdoor Workout */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-3.5">
          <div>
            <div className="flex items-center justify-between text-xs text-white/65">
              <span>{isFa ? "ورزش و دویدن فضای باز" : "Outdoor Workout Score"}</span>
              <Dumbbell className="h-4 w-4 text-emerald-300" />
            </div>
            <div className="mt-2 text-base font-bold text-white">{life.workoutTitle}</div>
          </div>
          <div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${life.workoutScore * 10}%`,
                  background:
                    life.workoutScore >= 8 ? "#34d399" : life.workoutScore >= 5 ? "#fbbf24" : "#fb7185",
                }}
              />
            </div>
            <p className="mt-2 text-xs leading-5 text-white/70">{life.workoutDesc}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
