import { Camera, MoonStar, Sparkles, Sunset } from "lucide-react";
import Card from "./Card";
import { Lang, Palette, WeatherData, formatNum, hhmm } from "../lib/weather";

function addMinutesIso(iso: string, deltaMin: number): string {
  const [datePart, timePart] = iso.split("T");
  const [h, m] = (timePart ?? "12:00").split(":").map(Number);
  let total = h * 60 + m + deltaMin;
  while (total < 0) total += 1440;
  total = total % 1440;
  const nh = String(Math.floor(total / 60)).padStart(2, "0");
  const nm = String(total % 60).padStart(2, "0");
  return `${datePart}T${nh}:${nm}`;
}

function getMoonPhase(dateStr: string, lang: Lang) {
  const d = new Date(dateStr);
  const synodic = 29.53058867;
  const knownNewMoon = new Date("2000-01-06T18:14:00Z").getTime();
  const days = (d.getTime() - knownNewMoon) / 86400000;
  const phase = ((days % synodic) + synodic) % synodic;
  const illum = Math.round(((1 - Math.cos((2 * Math.PI * phase) / synodic)) / 2) * 100);
  const isFa = lang === "fa";

  let name = "";
  if (phase < 1.85 || phase >= 27.68) name = isFa ? "ماه نو" : "New Moon";
  else if (phase < 5.54) name = isFa ? "هلال افزاینده" : "Waxing Crescent";
  else if (phase < 9.23) name = isFa ? "تربیع اول" : "First Quarter";
  else if (phase < 12.92) name = isFa ? "کوژماه افزاینده" : "Waxing Gibbous";
  else if (phase < 16.61) name = isFa ? "بدر (ماه کامل)" : "Full Moon";
  else if (phase < 20.3) name = isFa ? "کوژماه کاهنده" : "Waning Gibbous";
  else if (phase < 23.99) name = isFa ? "تربیع آخر" : "Last Quarter";
  else name = isFa ? "هلال کاهنده" : "Waning Crescent";

  return { name, illum };
}

export default function GoldenHourCard({
  data,
  lang,
  palette,
}: {
  data: WeatherData;
  lang: Lang;
  palette: Palette;
}) {
  const isFa = lang === "fa";
  const today = data.daily[0];
  const goldenStart = hhmm(addMinutesIso(today.sunset, -50), lang);
  const goldenEnd = hhmm(today.sunset, lang);
  const blueStart = hhmm(today.sunset, lang);
  const blueEnd = hhmm(addMinutesIso(today.sunset, 35), lang);

  const moon = getMoonPhase(today.date, lang);
  const cloud = data.current.cloudCover;
  const stargazeScore = Math.max(5, Math.min(100, Math.round(100 - cloud * 0.85 - moon.illum * 0.15)));

  return (
    <Card
      title={isFa ? "ساعت طلایی عکاسی و رصد شبانه" : "Golden Hour Photography & Stargazing"}
      icon={<Camera className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={210}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-300/25 bg-linear-to-br from-amber-500/15 to-orange-500/5 p-3.5">
          <div className="flex items-center justify-between text-xs text-amber-200/85">
            <span>{isFa ? "ساعت طلایی (Golden Hour)" : "Golden Hour"}</span>
            <Sunset className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-2 text-lg font-extrabold tracking-tight text-amber-100" dir="ltr">
            {goldenStart} – {goldenEnd}
          </div>
          <p className="mt-1.5 text-xs leading-5 text-white/75">
            {isFa
              ? "نور گرم و زاویه‌دار خورشید؛ بهترین بازه برای عکاسی پرتره و منظره."
              : "Warm low-angle sunlight; ideal window for outdoor photography."}
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-300/25 bg-linear-to-br from-indigo-500/15 to-sky-500/5 p-3.5">
          <div className="flex items-center justify-between text-xs text-sky-200/85">
            <span>{isFa ? "ساعت آبی (Blue Hour)" : "Blue Hour"}</span>
            <Sparkles className="h-4 w-4 text-sky-300" />
          </div>
          <div className="mt-2 text-lg font-extrabold tracking-tight text-sky-100" dir="ltr">
            {blueStart} – {blueEnd}
          </div>
          <p className="mt-1.5 text-xs leading-5 text-white/75">
            {isFa
              ? "آسمان نیلی عمیق پس از غروب؛ مناسب عکاسی شهری و نورپردازی."
              : "Deep twilight indigo sky right after sunset; great for cityscapes."}
          </p>
        </div>

        <div className="rounded-2xl border border-purple-300/25 bg-linear-to-br from-purple-500/15 to-fuchsia-500/5 p-3.5">
          <div className="flex items-center justify-between text-xs text-purple-200/85">
            <span>{isFa ? "رصد ستارگان و فاز ماه" : "Stargazing & Moon"}</span>
            <MoonStar className="h-4 w-4 text-purple-300" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-lg font-extrabold text-white">
              {isFa ? `دید ${formatNum(stargazeScore, lang)}٪` : `${stargazeScore}% Visibility`}
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-purple-100">
              {moon.name} ({formatNum(moon.illum, lang)}٪)
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-5 text-white/75">
            {stargazeScore >= 70
              ? isFa
                ? "آسمان صاف و شفاف؛ شرایط عالی برای رصد آسمان شب."
                : "Clear skies; great visibility for stars and constellations."
              : isFa
                ? "به دلیل پوشش ابر یا نور ماه، دید ستارگان محدودتر است."
                : "Cloud cover or moonlight reduces faint star visibility."}
          </p>
        </div>
      </div>
    </Card>
  );
}
