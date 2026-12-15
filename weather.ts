export type Unit = "C" | "F";
export type WindUnit = "kmh" | "ms";
export type Lang = "fa" | "en";
export type ThemeMode = "dynamic" | "crimson" | "midnight";

export interface City {
  name: string;
  enName?: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export interface AirQualityData {
  aqi: number;
  pm2_5: number;
  pm10: number;
  ozone: number;
  no2: number;
}

export interface AnalyticsSummary {
  slopePerHour: number;
  trendDirection: "warming" | "cooling" | "stable";
  min24h: number;
  max24h: number;
  avg24h: number;
  stdDev24h: number;
  anomalyScore: number; // Z-score of current temp vs 7-day daily average
  comfortScore: number; // 0 to 100
  bestOutdoorWindow: string;
  dewPoint: number;
  correlationTempHumidity: number; // Pearson correlation r (-1 to 1)
}

export interface WeatherData {
  timezone: string;
  fetchedAt: number;
  fromCache?: boolean;
  current: {
    time: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    isDay: boolean;
    precipitation: number;
    code: number;
    cloudCover: number;
    pressure: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
  };
  hourly: {
    time: string;
    temperature: number;
    humidity: number;
    pressure: number;
    windSpeed: number;
    code: number;
    isDay: boolean;
    rainChance: number;
  }[];
  daily: {
    date: string;
    code: number;
    max: number;
    min: number;
    sunrise: string;
    sunset: string;
    uv: number;
    rainChance: number;
    rainSum: number;
  }[];
  airQuality: AirQualityData | null;
  analytics: AnalyticsSummary;
}

export type Condition =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export function conditionOf(code: number): Condition {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return "cloudy";
}

const DESCRIPTIONS_FA: Record<number, string> = {
  0: "آسمان صاف",
  1: "عمدتاً صاف",
  2: "نیمه ابری",
  3: "ابری",
  45: "مه‌آلود",
  48: "مه یخ‌زده",
  51: "نم‌نم باران ملایم",
  53: "نم‌نم باران",
  55: "نم‌نم باران شدید",
  56: "نم‌نم یخ‌زده",
  57: "نم‌نم یخ‌زده شدید",
  61: "باران ضعیف",
  63: "باران",
  65: "باران شدید",
  66: "باران یخ‌زده",
  67: "باران یخ‌زده شدید",
  71: "برف ضعیف",
  73: "برف",
  75: "برف سنگین",
  77: "دانه‌های برف",
  80: "رگبار ضعیف",
  81: "رگبار",
  82: "رگبار شدید",
  85: "بارش برف",
  86: "بارش برف شدید",
  95: "رعدوبرق",
  96: "رعدوبرق با تگرگ",
  99: "رعدوبرق با تگرگ شدید",
};

const DESCRIPTIONS_EN: Record<number, string> = {
  0: "Clear Sky",
  1: "Mainly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing Rime Fog",
  51: "Light Drizzle",
  53: "Moderate Drizzle",
  55: "Dense Drizzle",
  56: "Light Freezing Drizzle",
  57: "Dense Freezing Drizzle",
  61: "Slight Rain",
  63: "Moderate Rain",
  65: "Heavy Rain",
  66: "Light Freezing Rain",
  67: "Heavy Freezing Rain",
  71: "Slight Snow",
  73: "Moderate Snow",
  75: "Heavy Snow",
  77: "Snow Grains",
  80: "Slight Showers",
  81: "Moderate Showers",
  82: "Violent Showers",
  85: "Slight Snow Showers",
  86: "Heavy Snow Showers",
  95: "Thunderstorm",
  96: "Thunderstorm & Hail",
  99: "Severe Thunderstorm",
};

export const describe = (code: number, lang: Lang = "fa") =>
  (lang === "fa" ? DESCRIPTIONS_FA[code] : DESCRIPTIONS_EN[code]) ?? (lang === "fa" ? "نامشخص" : "Unknown");

export interface Palette {
  key: string;
  bg: string;
  blobs: [string, string, string];
  accent: string;
  glow: "sun" | "moon" | null;
}

export function paletteOf(code: number, isDay: boolean, themeMode: ThemeMode = "dynamic"): Palette {
  if (themeMode === "crimson") {
    return {
      key: `crimson-${isDay ? "d" : "n"}`,
      bg: "linear-gradient(165deg, #090306 0%, #260611 45%, #4a081d 80%, #16040a 100%)",
      blobs: ["#e11d48", "#fb7185", "#9f1239"],
      accent: "#fda4af",
      glow: isDay ? "sun" : "moon",
    };
  }
  if (themeMode === "midnight") {
    return {
      key: `midnight-${isDay ? "d" : "n"}`,
      bg: "linear-gradient(165deg, #030712 0%, #0a1428 50%, #112240 85%, #060d1a 100%)",
      blobs: ["#38bdf8", "#0284c7", "#6366f1"],
      accent: "#7dd3fc",
      glow: isDay ? "sun" : "moon",
    };
  }

  const c = conditionOf(code);
  const key = `${c}-${isDay ? "d" : "n"}`;
  const P = (bg: string, blobs: [string, string, string], accent: string, glow: Palette["glow"]): Palette => ({
    key,
    bg,
    blobs,
    accent,
    glow,
  });

  if (c === "storm")
    return P(
      "linear-gradient(170deg,#07040f 0%,#2a0a4d 45%,#4c1d95 80%,#1e1b4b 100%)",
      ["#a855f7", "#ec4899", "#6366f1"],
      "#f0abfc",
      null,
    );

  if (isDay) {
    switch (c) {
      case "clear":
        return P(
          "linear-gradient(165deg,#0f172a 0%,#1e3a8a 42%,#0284c7 78%,#f59e0b 100%)",
          ["#fbbf24", "#f472b6", "#22d3ee"],
          "#fde047",
          "sun",
        );
      case "partly":
        return P(
          "linear-gradient(165deg,#172554 0%,#1d4ed8 48%,#3b82f6 82%,#fcd34d 100%)",
          ["#ffffff", "#fbbf24", "#38bdf8"],
          "#fde68a",
          "sun",
        );
      case "cloudy":
        return P(
          "linear-gradient(170deg,#1e293b 0%,#334155 50%,#475569 100%)",
          ["#e2e8f0", "#7dd3fc", "#a5b4fc"],
          "#e2e8f0",
          null,
        );
      case "fog":
        return P(
          "linear-gradient(170deg,#27303f 0%,#475569 55%,#64748b 100%)",
          ["#ffffff", "#cbd5e1", "#94a3b8"],
          "#f1f5f9",
          null,
        );
      case "drizzle":
      case "rain":
        return P(
          "linear-gradient(170deg,#09152b 0%,#163b6e 45%,#0e7490 100%)",
          ["#22d3ee", "#3b82f6", "#6366f1"],
          "#67e8f9",
          null,
        );
      case "snow":
        return P(
          "linear-gradient(170deg,#1e3a5f 0%,#3b6998 50%,#7fa8d4 100%)",
          ["#ffffff", "#93c5fd", "#c4b5fd"],
          "#e0f2fe",
          null,
        );
    }
  }

  switch (c) {
    case "clear":
      return P(
        "linear-gradient(170deg,#03030c 0%,#0f0c38 45%,#2e1065 80%,#4c1d95 100%)",
        ["#22d3ee", "#a855f7", "#10b981"],
        "#c4b5fd",
        "moon",
      );
    case "partly":
      return P(
        "linear-gradient(170deg,#050818 0%,#1e1b4b 50%,#312e81 100%)",
        ["#6366f1", "#22d3ee", "#c084fc"],
        "#c4b5fd",
        "moon",
      );
    case "cloudy":
      return P(
        "linear-gradient(170deg,#020617 0%,#0f172a 55%,#1e293b 100%)",
        ["#475569", "#6366f1", "#0ea5e9"],
        "#cbd5e1",
        null,
      );
    case "fog":
      return P(
        "linear-gradient(170deg,#0b1220 0%,#1e293b 60%,#334155 100%)",
        ["#64748b", "#94a3b8", "#475569"],
        "#cbd5e1",
        null,
      );
    case "drizzle":
    case "rain":
      return P(
        "linear-gradient(170deg,#020617 0%,#091933 50%,#082f49 100%)",
        ["#0ea5e9", "#4f46e5", "#06b6d4"],
        "#67e8f9",
        null,
      );
    default:
      return P(
        "linear-gradient(170deg,#0b1226 0%,#1e3a5f 55%,#3b5984 100%)",
        ["#93c5fd", "#c4b5fd", "#ffffff"],
        "#e0f2fe",
        null,
      );
  }
}

export function advice(d: WeatherData, lang: Lang = "fa"): { emoji: string; text: string } {
  const c = d.current;
  const today = d.daily[0];
  const cond = conditionOf(c.code);
  const aqi = d.airQuality?.aqi ?? 0;

  if (lang === "en") {
    if (aqi > 150) return { emoji: "😷", text: `Unhealthy air quality (AQI ${aqi}); wear an N95 mask outdoors.` };
    if (cond === "storm") return { emoji: "⚡", text: "Thunderstorms expected; stay indoors and avoid open areas." };
    if (cond === "snow") return { emoji: "🧣", text: "Snowfall active; wear thermal layers and non-slip footwear." };
    if (cond === "rain" || cond === "drizzle" || today.rainChance >= 60)
      return { emoji: "☂️", text: "High precipitation probability; carry an umbrella." };
    if (cond === "fog") return { emoji: "🌫️", text: "Low visibility due to fog; drive with caution." };
    if (c.windSpeed >= 40) return { emoji: "💨", text: "Strong wind gusts detected; secure loose outdoor items." };
    if (c.temperature >= 36) return { emoji: "🥵", text: "Extreme heat; stay hydrated and limit direct sun exposure." };
    if (c.temperature <= 3) return { emoji: "🥶", text: "Freezing temperatures; heavy winter coat recommended." };
    if (c.isDay && today.uv >= 6) return { emoji: "🧴", text: "High UV index; apply SPF 30+ sunscreen." };
    if (!c.isDay && cond === "clear") return { emoji: "🌙", text: "Clear night sky; ideal conditions for stargazing." };
    if (cond === "clear") return { emoji: "😎", text: `Optimal weather; best outdoor window around ${d.analytics.bestOutdoorWindow}.` };
    return { emoji: "🙂", text: `Moderate conditions; thermal comfort index is ${d.analytics.comfortScore}/100.` };
  }

  if (aqi > 150) return { emoji: "😷", text: `هوا ناسالم است (AQI ${faNum(aqi)})؛ حتماً از ماسک فیلتردار استفاده کنید.` };
  if (cond === "storm") return { emoji: "⚡", text: "رعدوبرق در راهه؛ بهتره امروز زیاد بیرون نباشی" };
  if (cond === "snow") return { emoji: "🧣", text: "برف میاد! لباس گرم و کفش مناسب یادت نره" };
  if (cond === "rain" || cond === "drizzle" || today.rainChance >= 60)
    return { emoji: "☂️", text: "احتمال بارش بالاست؛ چتر یادت نره" };
  if (cond === "fog") return { emoji: "🌫️", text: "هوا مه‌آلوده و دید کمه؛ با احتیاط رانندگی کن" };
  if (c.windSpeed >= 40) return { emoji: "💨", text: "باد شدیده؛ مراقب وسایل سبک باش" };
  if (c.temperature >= 36) return { emoji: "🥵", text: "هوا خیلی گرمه؛ آب زیاد بنوش و زیر آفتاب نمون" };
  if (c.temperature <= 3) return { emoji: "🥶", text: "هوا یخ‌بندونه؛ کت ضخیم و شال فراموش نشه" };
  if (c.isDay && today.uv >= 6) return { emoji: "🧴", text: "شاخص UV بالاست؛ کرم ضدآفتاب بزن" };
  if (!c.isDay && cond === "clear") return { emoji: "🌙", text: "آسمون صافه؛ شب خوبیه برای ستاره‌بینی" };
  if (cond === "clear") return { emoji: "😎", text: `روز عالی برای بیرون رفتن؛ بهترین بازه: ساعت ${d.analytics.bestOutdoorWindow}` };
  return { emoji: "🙂", text: `هوا معتدله؛ شاخص آسایش حرارتی ${faNum(d.analytics.comfortScore)} از ۱۰۰ است` };
}

/* ---------- Statistical & Meteorological Analytics Engine ---------- */
export function computeAnalytics(
  current: WeatherData["current"],
  hourly: WeatherData["hourly"],
  daily: WeatherData["daily"],
): AnalyticsSummary {
  const nowHour = current.time.slice(0, 13);
  let start = hourly.findIndex((h) => h.time.slice(0, 13) === nowHour);
  if (start < 0) start = 0;
  const next24 = hourly.slice(start, start + 24);
  const temps = next24.map((h) => h.temperature);
  const hums = next24.map((h) => h.humidity);

  const n = temps.length || 1;
  const min24h = Math.min(...temps);
  const max24h = Math.max(...temps);
  const avg24h = temps.reduce((a, b) => a + b, 0) / n;
  const variance = temps.reduce((acc, v) => acc + Math.pow(v - avg24h, 2), 0) / n;
  const stdDev24h = Math.sqrt(variance);

  // Ordinary Least Squares (OLS) linear regression slope over next 12 hours
  const slice12 = temps.slice(0, 12);
  const m = slice12.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < m; i++) {
    sumX += i;
    sumY += slice12[i];
    sumXY += i * slice12[i];
    sumXX += i * i;
  }
  const denom = m * sumXX - sumX * sumX;
  const slopePerHour = denom !== 0 ? (m * sumXY - sumX * sumY) / denom : 0;
  const trendDirection =
    slopePerHour > 0.18 ? "warming" : slopePerHour < -0.18 ? "cooling" : "stable";

  // 7-day baseline mean & Z-score anomaly
  const dailyMeans = daily.map((d) => (d.max + d.min) / 2);
  const weekMean = dailyMeans.reduce((a, b) => a + b, 0) / (dailyMeans.length || 1);
  const weekStd = Math.sqrt(
    dailyMeans.reduce((acc, v) => acc + Math.pow(v - weekMean, 2), 0) / (dailyMeans.length || 1),
  ) || 1.5;
  const anomalyScore = Number(((current.temperature - weekMean) / weekStd).toFixed(2));

  // Magnus-Tetens Dew Point formula
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * current.temperature) / (b + current.temperature) + Math.log(Math.max(1, current.humidity) / 100);
  const dewPoint = Number(((b * alpha) / (a - alpha)).toFixed(1));

  // Thermal Comfort Score (0-100 based on ideal 21°C, 45% humidity, light wind)
  const tempPenalty = Math.abs(current.feelsLike - 21) * 2.6;
  const humPenalty = Math.abs(current.humidity - 45) * 0.45;
  const windPenalty = Math.max(0, current.windSpeed - 18) * 0.7;
  const rainPenalty = current.precipitation > 0 ? 18 : 0;
  const comfortScore = Math.round(Math.max(5, Math.min(100, 100 - tempPenalty - humPenalty - windPenalty - rainPenalty)));

  // Best Outdoor Window in next 24h
  let bestIdx = 0;
  let bestScore = -999;
  next24.forEach((h, idx) => {
    const score =
      100 -
      Math.abs(h.temperature - 22) * 3 -
      h.rainChance * 0.8 -
      Math.max(0, h.windSpeed - 20) * 0.8;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });
  const bestHourStr = (next24[bestIdx]?.time.split("T")[1] ?? "16:00").slice(0, 5);
  const endHourNum = (Number(bestHourStr.split(":")[0]) + 2) % 24;
  const bestOutdoorWindow = `${bestHourStr} - ${String(endHourNum).padStart(2, "0")}:00`;

  // Pearson Correlation between Temperature & Humidity over 24h
  const avgHum = hums.reduce((acc, v) => acc + v, 0) / n;
  let num = 0, denT = 0, denH = 0;
  for (let i = 0; i < n; i++) {
    const dt = temps[i] - avg24h;
    const dh = hums[i] - avgHum;
    num += dt * dh;
    denT += dt * dt;
    denH += dh * dh;
  }
  const correlationTempHumidity =
    denT > 0 && denH > 0 ? Number((num / Math.sqrt(denT * denH)).toFixed(2)) : 0;

  return {
    slopePerHour: Number(slopePerHour.toFixed(2)),
    trendDirection,
    min24h,
    max24h,
    avg24h: Number(avg24h.toFixed(1)),
    stdDev24h: Number(stdDev24h.toFixed(1)),
    anomalyScore,
    comfortScore,
    bestOutdoorWindow,
    dewPoint,
    correlationTempHumidity,
  };
}

export interface Overview {
  temperature: number;
  code: number;
  isDay: boolean;
}

export async function fetchOverview(cities: City[]): Promise<Overview[]> {
  if (cities.length === 0) return [];
  const params = new URLSearchParams({
    latitude: cities.map((c) => c.latitude).join(","),
    longitude: cities.map((c) => c.longitude).join(","),
    current: "temperature_2m,weather_code,is_day",
    timezone: "auto",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("overview failed");
  const d = await res.json();
  const arr = Array.isArray(d) ? d : [d];
  return arr.map((x: any) => ({
    temperature: x.current.temperature_2m,
    code: x.current.weather_code,
    isDay: x.current.is_day === 1,
  }));
}

export const toUnit = (c: number, unit: Unit) => (unit === "C" ? c : (c * 9) / 5 + 32);

export const formatNum = (n: number, lang: Lang = "fa", digits = 0) =>
  new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
    useGrouping: false,
  }).format(n);

export const faNum = (n: number, digits = 0) => formatNum(n, "fa", digits);

export const temp = (c: number, unit: Unit, lang: Lang = "fa") => {
  const v = Math.round(toUnit(c, unit));
  return `${formatNum(v === 0 ? 0 : v, lang)}°`;
};

export const formatWind = (kmh: number, windUnit: WindUnit, lang: Lang = "fa") => {
  const val = windUnit === "kmh" ? kmh : kmh / 3.6;
  return formatNum(val, lang, windUnit === "ms" ? 1 : 0);
};

export const hhmm = (iso: string, lang: Lang = "fa") => {
  const t = iso.split("T")[1] ?? "00:00";
  const [h, m] = t.split(":");
  const two = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", { minimumIntegerDigits: 2, useGrouping: false });
  return `${two.format(Number(h))}:${two.format(Number(m))}`;
};

export const hourOnly = (iso: string, lang: Lang = "fa") => {
  const h = Number((iso.split("T")[1] ?? "0:0").split(":")[0]);
  return lang === "fa" ? faNum(h) : `${String(h).padStart(2, "0")}:00`;
};

const parseDate = (d: string) => {
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, day, 12);
};

export const weekday = (d: string, lang: Lang = "fa") =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", { weekday: lang === "fa" ? "long" : "short" }).format(parseDate(d));

export const persianDate = (d: string, lang: Lang = "fa") =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    day: "numeric",
    month: lang === "fa" ? "long" : "short",
  }).format(parseDate(d));

export const fullPersianDate = (d: string, lang: Lang = "fa") =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseDate(d));

export function windDirectionName(deg: number, lang: Lang = "fa") {
  const fa = ["شمال", "شمال‌شرق", "شرق", "جنوب‌شرق", "جنوب", "جنوب‌غرب", "غرب", "شمال‌غرب"];
  const en = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
  return (lang === "fa" ? fa : en)[Math.round(deg / 45) % 8];
}

export function uvLabel(uv: number, lang: Lang = "fa") {
  if (lang === "en") {
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
  }
  if (uv < 3) return "کم";
  if (uv < 6) return "متوسط";
  if (uv < 8) return "زیاد";
  if (uv < 11) return "خیلی زیاد";
  return "خطرناک";
}

export function humidityLabel(h: number, lang: Lang = "fa") {
  if (lang === "en") {
    if (h < 30) return "Dry";
    if (h < 60) return "Comfortable";
    if (h < 80) return "Humid";
    return "Very Humid";
  }
  if (h < 30) return "خشک";
  if (h < 60) return "مطبوع";
  if (h < 80) return "مرطوب";
  return "بسیار مرطوب";
}

export function aqiInfo(aqi: number, lang: Lang = "fa") {
  if (aqi <= 50) return { label: lang === "fa" ? "پاک" : "Good", color: "#34d399" };
  if (aqi <= 100) return { label: lang === "fa" ? "قابل قبول" : "Moderate", color: "#facc15" };
  if (aqi <= 150) return { label: lang === "fa" ? "ناسالم برای حساس‌ها" : "Sensitive", color: "#fb923c" };
  if (aqi <= 200) return { label: lang === "fa" ? "ناسالم" : "Unhealthy", color: "#f87171" };
  if (aqi <= 300) return { label: lang === "fa" ? "بسیار ناسالم" : "Very Unhealthy", color: "#c084fc" };
  return { label: lang === "fa" ? "خطرناک" : "Hazardous", color: "#e11d48" };
}

export const POPULAR_CITIES: City[] = [
  { name: "تهران", enName: "Tehran", country: "ایران", latitude: 35.6892, longitude: 51.389 },
  { name: "مشهد", enName: "Mashhad", country: "ایران", latitude: 36.2605, longitude: 59.6168 },
  { name: "اصفهان", enName: "Isfahan", country: "ایران", latitude: 32.6546, longitude: 51.668 },
  { name: "شیراز", enName: "Shiraz", country: "ایران", latitude: 29.5918, longitude: 52.5837 },
  { name: "تبریز", enName: "Tabriz", country: "ایران", latitude: 38.0962, longitude: 46.2738 },
  { name: "رشت", enName: "Rasht", country: "ایران", latitude: 37.2808, longitude: 49.5832 },
  { name: "توکیو", enName: "Tokyo", country: "ژاپن", latitude: 35.6762, longitude: 139.6503 },
  { name: "مادرید", enName: "Madrid", country: "اسپانیا", latitude: 40.4168, longitude: -3.7038 },
  { name: "مونیخ", enName: "Munich", country: "آلمان", latitude: 48.1351, longitude: 11.582 },
  { name: "سئول", enName: "Seoul", country: "کره جنوبی", latitude: 37.5665, longitude: 126.978 },
];

export async function searchCities(query: string, lang: Lang = "fa", signal?: AbortSignal): Promise<City[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query,
  )}&count=6&language=${lang}&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("search failed");
  const data = await res.json();
  return (data.results ?? []).map((r: any) => ({
    name: r.name,
    enName: r.name,
    region: r.admin1,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function reverseName(lat: number, lon: number, lang: Lang = "fa"): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang}`,
    );
    if (!res.ok) return null;
    const d = await res.json();
    return d.city || d.locality || d.principalSubdivision || null;
  } catch {
    return null;
  }
}

const CACHE_PREFIX = "asemoon:cache:v2:";

export async function fetchWeather(lat: number, lon: number, signal?: AbortSignal): Promise<WeatherData> {
  const cacheKey = `${CACHE_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    hourly: "temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,precipitation_probability,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum",
    timezone: "auto",
    forecast_days: "7",
  });

  const aqParams = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide",
  });

  try {
    const [res, aqRes] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal }),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${aqParams}`, { signal }).catch(() => null),
    ]);

    if (!res.ok) throw new Error("weather failed");
    const d = await res.json();
    const c = d.current;

    let airQuality: AirQualityData | null = null;
    if (aqRes && aqRes.ok) {
      const aqJson = await aqRes.json();
      if (aqJson.current) {
        airQuality = {
          aqi: Math.round(aqJson.current.us_aqi ?? 0),
          pm2_5: Number((aqJson.current.pm2_5 ?? 0).toFixed(1)),
          pm10: Number((aqJson.current.pm10 ?? 0).toFixed(1)),
          ozone: Math.round(aqJson.current.ozone ?? 0),
          no2: Math.round(aqJson.current.nitrogen_dioxide ?? 0),
        };
      }
    }

    const hourly = d.hourly.time.map((t: string, i: number) => ({
      time: t,
      temperature: d.hourly.temperature_2m[i],
      humidity: d.hourly.relative_humidity_2m?.[i] ?? 50,
      pressure: d.hourly.pressure_msl?.[i] ?? 1013,
      windSpeed: d.hourly.wind_speed_10m?.[i] ?? 0,
      code: d.hourly.weather_code[i],
      isDay: d.hourly.is_day[i] === 1,
      rainChance: d.hourly.precipitation_probability[i] ?? 0,
    }));

    const daily = d.daily.time.map((t: string, i: number) => ({
      date: t,
      code: d.daily.weather_code[i],
      max: d.daily.temperature_2m_max[i],
      min: d.daily.temperature_2m_min[i],
      sunrise: d.daily.sunrise[i],
      sunset: d.daily.sunset[i],
      uv: d.daily.uv_index_max[i] ?? 0,
      rainChance: d.daily.precipitation_probability_max[i] ?? 0,
      rainSum: d.daily.precipitation_sum[i] ?? 0,
    }));

    const current = {
      time: c.time,
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      isDay: c.is_day === 1,
      precipitation: c.precipitation,
      code: c.weather_code,
      cloudCover: c.cloud_cover,
      pressure: c.pressure_msl,
      windSpeed: c.wind_speed_10m,
      windDirection: c.wind_direction_10m,
      windGusts: c.wind_gusts_10m,
    };

    const analytics = computeAnalytics(current, hourly, daily);

    const payload: WeatherData = {
      timezone: d.timezone,
      fetchedAt: Date.now(),
      fromCache: false,
      current,
      hourly,
      daily,
      airQuality,
      analytics,
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(payload));
    } catch {
      /* ignore storage quota */
    }
    return payload;
  } catch (err) {
    if (signal?.aborted) throw err;
    // Offline fallback from localStorage cache
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed: WeatherData = JSON.parse(cached);
        return { ...parsed, fromCache: true };
      }
    } catch {
      /* ignore */
    }
    throw err;
  }
}


/* ---------- Critical Weather Alerts ---------- */
export interface WeatherAlert {
  level: "danger" | "warning";
  title: string;
  detail: string;
}

export function getWeatherAlerts(d: WeatherData, lang: Lang = "fa"): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const isFa = lang === "fa";
  const c = d.current;
  const today = d.daily[0];
  const cond = conditionOf(c.code);
  const aqi = d.airQuality?.aqi ?? 0;

  if (aqi >= 151) {
    alerts.push({
      level: "danger",
      title: isFa ? `هشدار آلودگی هوا (AQI ${faNum(aqi)})` : `Unhealthy Air Quality Alert (AQI ${aqi})`,
      detail: isFa
        ? "غلظت ذرات معلق بالاست؛ فعالیت طولانی در فضای باز را محدود کرده و ماسک بزنید."
        : "Elevated particulate matter detected; limit prolonged outdoor exertion and wear a mask.",
    });
  }

  if (cond === "storm") {
    alerts.push({
      level: "danger",
      title: isFa ? "هشدار رعدوبرق و طوفان" : "Severe Thunderstorm Warning",
      detail: isFa
        ? "احتمال صاعقه و رگبار شدید وجود دارد؛ از تردد در مناطق باز خودداری کنید."
        : "Lightning and heavy convective showers active; seek shelter indoors.",
    });
  }

  if (c.temperature >= 37) {
    alerts.push({
      level: "danger",
      title: isFa ? "هشدار گرمای شدید" : "Extreme Heat Advisory",
      detail: isFa
        ? "دمای هوا در محدوده گرمازدگی است؛ آب کافی بنوشید و در ساعات اوج آفتاب بیرون نمانید."
        : "High heat stress risk; stay hydrated and avoid direct midday sun.",
    });
  } else if (c.temperature <= 0) {
    alerts.push({
      level: "warning",
      title: isFa ? "هشدار یخبندان و سرمای زیر صفر" : "Frost & Sub-Zero Warning",
      detail: isFa
        ? "سطح معابر ممکن است لغزنده باشد؛ پوشش چندلایه و گرم توصیه می‌شود."
        : "Sub-zero temperatures detected; watch for black ice and dress warmly.",
    });
  }

  if (c.windSpeed >= 42 || c.windGusts >= 55) {
    alerts.push({
      level: "warning",
      title: isFa ? "هشدار وزش باد شدید" : "High Wind Gust Advisory",
      detail: isFa
        ? `سرعت تندباد به ${faNum(Math.round(c.windGusts))} کیلومتر بر ساعت می‌رسد؛ احتیاط کنید.`
        : `Wind gusts reaching ${Math.round(c.windGusts)} km/h; secure loose objects.`,
    });
  }

  if (today && today.uv >= 8 && c.isDay) {
    alerts.push({
      level: "warning",
      title: isFa ? "هشدار اشعه فرابنفش (UV بالا)" : "Very High UV Radiation Alert",
      detail: isFa
        ? "استفاده از عینک آفتابی و ضدآفتاب با SPF بالا ضروری است."
        : "Unprotected skin can burn quickly; wear sunglasses and SPF 30+ sunscreen.",
    });
  }

  return alerts;
}

/* ---------- Smart Lifestyle & Daily Assistant ---------- */
export interface LifestyleInsights {
  outfitTitle: string;
  outfitDesc: string;
  carWashStatus: "great" | "fair" | "avoid";
  carWashTitle: string;
  carWashDesc: string;
  workoutScore: number; // 1 to 10
  workoutTitle: string;
  workoutDesc: string;
}

export function computeLifestyleInsights(d: WeatherData, lang: Lang = "fa"): LifestyleInsights {
  const isFa = lang === "fa";
  const c = d.current;
  const feels = c.feelsLike;
  const cond = conditionOf(c.code);
  const aqi = d.airQuality?.aqi ?? 40;

  // 1. Outfit recommendation
  let outfitTitle = "";
  let outfitDesc = "";
  if (feels <= 4) {
    outfitTitle = isFa ? "کاپشن زمستانی و شال‌گردن" : "Heavy Winter Coat & Layers";
    outfitDesc = isFa ? "هوا سرد و سوزناک است؛ دستکش و کلاه هم همراه داشته باشید." : "Cold conditions; thermal inner layer and warm outerwear advised.";
  } else if (feels <= 13) {
    outfitTitle = isFa ? "پالتو سبک، هودی یا ژاکت" : "Jacket, Hoodie or Sweater";
    outfitDesc = isFa ? "هوا خنک است و برای عصرها لباس آستین‌بلند نیاز دارید." : "Chilly breeze; layered mid-weight clothing works best.";
  } else if (feels <= 22) {
    outfitTitle = isFa ? "پیراهن نخی یا تی‌شرت + رویه‌ی نازک" : "Light Long-Sleeve or Tee";
    outfitDesc = isFa ? "دمای ایده‌آل و مطبوع برای پوشش روزمره و راحت." : "Comfortable mild temperature; breathable casual wear.";
  } else if (feels <= 30) {
    outfitTitle = isFa ? "تی‌شرت نخی و لباس خنک" : "Light Cotton T-Shirt";
    outfitDesc = isFa ? "رنگ‌های روشن و پارچه‌های تنفس‌پذیر انتخاب کنید." : "Warm weather; opt for light-colored breathable fabrics.";
  } else {
    outfitTitle = isFa ? "لباس بسیار سبک + عینک آفتابی" : "Ultra-Light Wear & Sunglasses";
    outfitDesc = isFa ? "هوا بسیار گرم است؛ کلاه نقاب‌دار و بطری آب فراموش نشود." : "Hot weather; sun protection and hydration are essential.";
  }

  if (cond === "rain" || cond === "drizzle" || (d.daily[0]?.rainChance ?? 0) >= 55) {
    outfitDesc += isFa ? " (چتر یا بارانی همراه ببرید)" : " (Carry an umbrella or rain shell)";
  }

  // 2. Car Wash Index (check next 3 days rain & current AQI/dust)
  const next3RainMax = Math.max(...d.daily.slice(0, 3).map((day) => day.rainChance));
  const next3RainSum = d.daily.slice(0, 3).reduce((acc, day) => acc + day.rainSum, 0);
  let carWashStatus: "great" | "fair" | "avoid" = "great";
  let carWashTitle = "";
  let carWashDesc = "";

  if (cond === "rain" || cond === "snow" || cond === "storm" || next3RainMax >= 55 || next3RainSum >= 2) {
    carWashStatus = "avoid";
    carWashTitle = isFa ? "فعلاً دست نگه دارید" : "Hold Off for Now";
    carWashDesc = isFa
      ? `تا ۷۲ ساعت آینده احتمال بارش (${faNum(next3RainMax)}٪) بالاست.`
      : `High rain probability (${next3RainMax}%) within the next 72 hours.`;
  } else if (aqi > 130 || c.windSpeed > 32 || next3RainMax >= 30) {
    carWashStatus = "fair";
    carWashTitle = isFa ? "متوسط (احتمال غبار یا ابر)" : "Fair Conditions";
    carWashDesc = isFa
      ? "بارندگی جدی نیست اما کمی باد یا گردوغبار وجود دارد."
      : "No heavy rain expected, though mild dust or gusts may occur.";
  } else {
    carWashStatus = "great";
    carWashTitle = isFa ? "عالی برای کارواش!" : "Ideal for Car Wash!";
    carWashDesc = isFa
      ? "تا ۳ روز آینده آسمان پایدار و بدون بارندگی است."
      : "Clear and dry forecast for the next 3 days.";
  }

  // 3. Outdoor Workout Score (1 to 10)
  let rawScore = 10;
  rawScore -= Math.abs(feels - 19) * 0.25;
  if (aqi > 100) rawScore -= (aqi - 100) / 30;
  if (cond === "rain" || cond === "storm" || cond === "snow") rawScore -= 4.5;
  if (c.windSpeed > 28) rawScore -= 1.5;
  const workoutScore = Math.max(1, Math.min(10, Math.round(rawScore)));

  const workoutTitle =
    workoutScore >= 8
      ? isFa
        ? `${faNum(workoutScore)} از ۱۰ · ایده‌آل`
        : `${workoutScore}/10 · Optimal`
      : workoutScore >= 5
        ? isFa
          ? `${faNum(workoutScore)} از ۱۰ · قابل قبول`
          : `${workoutScore}/10 · Moderate`
        : isFa
          ? `${faNum(workoutScore)} از ۱۰ · نامناسب`
          : `${workoutScore}/10 · Poor`;

  const workoutDesc =
    workoutScore >= 8
      ? isFa
        ? "شرایط عالی برای دویدن، پیاده‌روی سریع و تمرین فضای باز."
        : "Great air and temperature for running or outdoor training."
      : workoutScore >= 5
        ? isFa
          ? "تمرین سبک فضای باز مناسب است؛ شدت را کنترل کنید."
          : "Suitable for light outdoor exercise; pace yourself."
        : isFa
          ? "به دلیل دما، بارش یا آلودگی هوا، تمرین داخل سالن بهتر است."
          : "Indoor gym workout recommended due to weather or AQI.";

  return {
    outfitTitle,
    outfitDesc,
    carWashStatus,
    carWashTitle,
    carWashDesc,
    workoutScore,
    workoutTitle,
    workoutDesc,
  };
}
