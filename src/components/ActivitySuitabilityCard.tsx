import { useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import Card from "./Card";
import { Lang, Palette, WeatherData, computeActivityScores, formatNum } from "../lib/weather";
import { cn } from "../utils/cn";

type AudienceProfile = "all" | "athlete" | "photographer" | "stargazer" | "driver";

export default function ActivitySuitabilityCard({
  data,
  lang,
  palette,
}: {
  data: WeatherData;
  lang: Lang;
  palette: Palette;
}) {
  const [profile, setProfile] = useState<AudienceProfile>("all");
  const isFa = lang === "fa";
  const allActivities = computeActivityScores(data, lang);

  const profiles: { id: AudienceProfile; label: string }[] = [
    { id: "all", label: isFa ? "همه فعالیت‌ها" : "All" },
    { id: "athlete", label: isFa ? "ورزشکار" : "Athlete" },
    { id: "photographer", label: isFa ? "عکاس" : "Photographer" },
    { id: "stargazer", label: isFa ? "رصد آسمان" : "Stargazer" },
    { id: "driver", label: isFa ? "راننده" : "Driver" },
  ];

  const ordered = [...allActivities].sort((a, b) => {
    const priority: Record<AudienceProfile, string[]> = {
      all: [],
      athlete: ["run", "picnic"],
      photographer: ["photo", "star"],
      stargazer: ["star", "photo"],
      driver: ["drive", "laundry"],
    };
    const pList = priority[profile];
    const ia = pList.indexOf(a.id);
    const ib = pList.indexOf(b.id);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  return (
    <Card
      title={isFa ? "امروز برای چه کاری مناسبه؟ (حالت‌های تخصصی)" : "Best Activities Today & Specialized Modes"}
      icon={<Compass className="h-4 w-4" style={{ color: palette.accent }} />}
      delay={185}
      action={
        <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/15 bg-white/10 p-0.5 text-[11px]">
          {profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => setProfile(p.id)}
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 font-semibold transition",
                profile === p.id ? "bg-white text-slate-900 shadow" : "text-white/75 hover:text-white",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((item, idx) => {
          const isHighlighted = profile !== "all" && idx === 0;
          const barColor = item.score >= 8 ? "#34d399" : item.score >= 5 ? "#fbbf24" : "#fb7185";
          return (
            <div
              key={item.id}
              className={cn(
                "rounded-2xl border p-3.5 transition",
                isHighlighted
                  ? "border-amber-300/60 bg-linear-to-br from-amber-400/20 to-white/[0.06] shadow-[0_0_24px_-8px_rgba(251,191,36,0.6)]"
                  : "border-white/15 bg-white/[0.06]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                  {isHighlighted && <Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                  {item.label}
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950"
                  style={{ background: barColor }}
                >
                  {formatNum(item.score, lang)}/10 · {item.badge}
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${item.score * 10}%`, background: barColor }}
                />
              </div>

              <p className="mt-2 text-xs leading-5 text-white/75">{item.reason}</p>
              <div className="mt-1.5 text-[11px] font-medium text-sky-200">
                {isFa ? `بهترین زمان: ${item.bestTime}` : `Best window: ${item.bestTime}`}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
