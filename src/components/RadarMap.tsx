import { Radar } from "lucide-react";
import Card from "./Card";
import { City, Lang } from "../lib/weather";

export default function RadarMap({ city, lang }: { city: City; lang: Lang }) {
  const isFa = lang === "fa";
  const src = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=km/h&zoom=7&overlay=rain&product=ecmwf&level=surface&lat=${city.latitude}&lon=${city.longitude}&detailLat=${city.latitude}&detailLon=${city.longitude}&marker=true`;

  return (
    <Card
      title={isFa ? "رادار زنده بارش و توده ابرها (ECMWF Live Radar)" : "Live Precipitation & Cloud Radar (ECMWF)"}
      icon={<Radar className="h-4 w-4 text-sky-300" />}
      delay={650}
    >
      <div className="overflow-hidden rounded-2xl border border-white/20 bg-slate-950/60">
        <iframe
          title="Live Weather Radar"
          src={src}
          className="h-[340px] w-full border-0 md:h-[400px]"
          loading="lazy"
        />
      </div>
    </Card>
  );
}
