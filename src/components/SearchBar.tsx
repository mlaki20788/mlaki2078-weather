import { useEffect, useRef, useState } from "react";
import { Search, MapPin, Loader2, LocateFixed } from "lucide-react";
import { City, Lang, searchCities } from "../lib/weather";

interface Props {
  onSelect: (city: City) => void;
  onLocate: () => void;
  locating: boolean;
  lang: Lang;
  placeholder?: string;
}

export default function SearchBar({ onSelect, onLocate, locating, lang, placeholder }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [empty, setEmpty] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setEmpty(false);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await searchCities(q, lang, ctrl.signal);
        setResults(r);
        setEmpty(r.length === 0);
        setOpen(true);
      } catch {
        /* aborted or failed */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, lang]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pick = (c: City) => {
    onSelect(c);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  return (
    <div className="flex w-full items-center gap-2 md:max-w-md">
      <div ref={wrapRef} className="relative flex-1">
        <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/15 px-4 py-2.5 backdrop-blur-md transition focus-within:border-white/50 focus-within:bg-white/25">
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-white/80" />
          ) : (
            <Search className="h-5 w-5 text-white/80" />
          )}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) pick(results[0]);
            }}
            placeholder={
              placeholder ?? (lang === "fa" ? "جستجوی شهر... (مثلاً توکیو، تهران)" : "Search city... (e.g. Tokyo, Madrid)")
            }
            className="w-full bg-transparent text-sm text-white placeholder-white/60 outline-none"
          />
        </div>

        {open && (results.length > 0 || empty) && (
          <ul className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-white/20 bg-slate-900/95 text-white shadow-2xl backdrop-blur-xl">
            {results.map((c, i) => (
              <li key={`${c.latitude}-${c.longitude}-${i}`}>
                <button
                  onClick={() => pick(c)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-start transition hover:bg-white/10"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-sky-300" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{c.name}</span>
                    <span className="block text-xs text-white/60">
                      {[c.region, c.country].filter(Boolean).join(lang === "fa" ? "، " : ", ")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {empty && (
              <li className="px-4 py-3 text-sm text-white/70">
                {lang === "fa" ? "شهری با این نام پیدا نشد." : "No matching cities found."}
              </li>
            )}
          </ul>
        )}
      </div>

      <button
        onClick={onLocate}
        title={lang === "fa" ? "موقعیت فعلی من" : "My Current Location"}
        aria-label={lang === "fa" ? "موقعیت فعلی من" : "My Current Location"}
        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30"
      >
        {locating ? <Loader2 className="h-5 w-5 animate-spin" /> : <LocateFixed className="h-5 w-5" />}
      </button>
    </div>
  );
}
