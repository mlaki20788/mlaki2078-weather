import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from "lucide-react";
import { conditionOf } from "../lib/weather";
import { cn } from "../utils/cn";

interface Props {
  code: number;
  isDay?: boolean;
  className?: string;
}

export default function WeatherIcon({ code, isDay = true, className }: Props) {
  const c = conditionOf(code);
  const cls = cn("shrink-0", className);
  switch (c) {
    case "clear":
      return isDay ? (
        <Sun className={cn(cls, "text-amber-300")} strokeWidth={1.5} />
      ) : (
        <Moon className={cn(cls, "text-indigo-100")} strokeWidth={1.5} />
      );
    case "partly":
      return isDay ? (
        <CloudSun className={cn(cls, "text-amber-100")} strokeWidth={1.5} />
      ) : (
        <CloudMoon className={cn(cls, "text-indigo-100")} strokeWidth={1.5} />
      );
    case "cloudy":
      return <Cloud className={cn(cls, "text-slate-100")} strokeWidth={1.5} />;
    case "fog":
      return <CloudFog className={cn(cls, "text-slate-200")} strokeWidth={1.5} />;
    case "drizzle":
      return <CloudDrizzle className={cn(cls, "text-sky-200")} strokeWidth={1.5} />;
    case "rain":
      return <CloudRain className={cn(cls, "text-sky-200")} strokeWidth={1.5} />;
    case "snow":
      return <CloudSnow className={cn(cls, "text-white")} strokeWidth={1.5} />;
    case "storm":
      return <CloudLightning className={cn(cls, "text-yellow-200")} strokeWidth={1.5} />;
  }
}
