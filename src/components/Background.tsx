import { useEffect, useRef, useState } from "react";
import { Palette, conditionOf } from "../lib/weather";

/* ------------------------------------------------------------------ */
/*  Layered gradient sky with drifting aurora blobs + cross-fade       */
/* ------------------------------------------------------------------ */
function Sky({ p }: { p: Palette }) {
  return (
    <div className="animate-fade-in absolute inset-0 overflow-hidden" style={{ background: p.bg }}>
      <div
        className="animate-drift-1 absolute -right-[10vw] -top-[10vh] h-[55vw] max-h-[620px] w-[55vw] max-w-[620px] rounded-full opacity-50 blur-[90px]"
        style={{ background: p.blobs[0] }}
      />
      <div
        className="animate-drift-2 absolute -left-[12vw] top-[25vh] h-[50vw] max-h-[560px] w-[50vw] max-w-[560px] rounded-full opacity-45 blur-[100px]"
        style={{ background: p.blobs[1] }}
      />
      <div
        className="animate-drift-3 absolute bottom-[-15vh] right-[20vw] h-[45vw] max-h-[520px] w-[45vw] max-w-[520px] rounded-full opacity-40 blur-[100px]"
        style={{ background: p.blobs[2] }}
      />

      {p.glow === "sun" && (
        <div
          className="absolute -left-[8vw] -top-[14vh] h-[70vw] max-h-[780px] w-[70vw] max-w-[780px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,244,190,.9) 0%, rgba(255,214,102,.45) 28%, rgba(255,180,60,.12) 55%, transparent 70%)",
          }}
        />
      )}
      {p.glow === "moon" && (
        <div
          className="absolute -left-[6vw] -top-[10vh] h-[50vw] max-h-[560px] w-[50vw] max-w-[560px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(220,230,255,.35) 0%, rgba(165,180,252,.15) 35%, transparent 68%)",
          }}
        />
      )}

      {/* vignette */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 30%, transparent 40%, rgba(0,0,0,.35) 100%)" }}
      />
    </div>
  );
}

export function Background({ palette, code }: { palette: Palette; code: number }) {
  const [layers, setLayers] = useState<Palette[]>([palette]);

  useEffect(() => {
    setLayers((l) => (l[l.length - 1].key === palette.key ? l : [l[l.length - 1], palette]));
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 1600);
    return () => clearTimeout(t);
  }, [palette]);

  const storm = conditionOf(code) === "storm";

  return (
    <div className="fixed inset-0 z-0">
      {layers.map((l) => (
        <Sky key={l.key} p={l} />
      ))}
      {storm && <div className="animate-sky-flash absolute inset-0 bg-white" />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Canvas particles: rain / snow / stars / sun motes / shooting stars */
/* ------------------------------------------------------------------ */
type Kind = "rain" | "snow" | "stars" | "motes" | "none";

interface P {
  x: number;
  y: number;
  v: number;
  s: number;
  a: number;
  ph: number;
}

export function Particles({ code, isDay }: { code: number; isDay: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cond = conditionOf(code);
    let kind: Kind = "none";
    let count = 0;
    if (cond === "rain") [kind, count] = ["rain", 150];
    else if (cond === "drizzle") [kind, count] = ["rain", 70];
    else if (cond === "storm") [kind, count] = ["rain", 230];
    else if (cond === "snow") [kind, count] = ["snow", 140];
    else if (!isDay && cond !== "fog") [kind, count] = ["stars", cond === "cloudy" ? 50 : 170];
    else if (isDay && (cond === "clear" || cond === "partly")) [kind, count] = ["motes", 38];

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (kind === "none") return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const parts: P[] = Array.from({ length: count }, () => {
      if (kind === "rain")
        return { x: rnd(0, w + 200), y: rnd(0, h), v: rnd(14, 26), s: rnd(10, 26), a: rnd(0.15, 0.5), ph: 0 };
      if (kind === "snow")
        return { x: rnd(0, w), y: rnd(0, h), v: rnd(0.6, 2), s: rnd(1.2, 4), a: rnd(0.4, 0.95), ph: rnd(0, 6.28) };
      if (kind === "stars")
        return { x: rnd(0, w), y: rnd(0, h * 0.85), v: rnd(0.5, 2.2), s: rnd(0.4, 1.7), a: rnd(0.4, 1), ph: rnd(0, 6.28) };
      return { x: rnd(0, w), y: rnd(0, h), v: rnd(0.1, 0.45), s: rnd(1, 3.6), a: rnd(0.15, 0.5), ph: rnd(0, 6.28) };
    });

    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShoot = performance.now() + rnd(2500, 6000);
    const slant = cond === "storm" ? 7 : 3.5;
    let raf = 0;

    const frame = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      if (kind === "rain") {
        ctx.lineCap = "round";
        for (const p of parts) {
          ctx.strokeStyle = `rgba(200,228,255,${p.a})`;
          ctx.lineWidth = p.s > 20 ? 1.6 : 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - slant * (p.s / 8), p.y + p.s);
          ctx.stroke();
          p.y += p.v;
          p.x -= slant;
          if (p.y > h) {
            p.y = -30;
            p.x = rnd(0, w + 200);
          }
        }
      } else if (kind === "snow") {
        for (const p of parts) {
          ctx.fillStyle = `rgba(255,255,255,${p.a})`;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(t + p.ph) * 18, p.y, p.s, 0, 6.283);
          ctx.fill();
          p.y += p.v;
          if (p.y > h + 10) {
            p.y = -10;
            p.x = rnd(0, w);
          }
        }
      } else if (kind === "stars") {
        for (const p of parts) {
          const a = p.a * (0.45 + 0.55 * Math.sin(t * p.v + p.ph));
          ctx.fillStyle = `rgba(255,255,255,${Math.max(0, a)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s, 0, 6.283);
          ctx.fill();
        }
        if (!shoot && now > nextShoot) {
          shoot = { x: rnd(w * 0.3, w), y: rnd(0, h * 0.35), vx: -rnd(9, 14), vy: rnd(4, 7), life: 1 };
        }
        if (shoot) {
          const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9);
          g.addColorStop(0, `rgba(255,255,255,${shoot.life})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(shoot.x, shoot.y);
          ctx.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9);
          ctx.stroke();
          shoot.x += shoot.vx;
          shoot.y += shoot.vy;
          shoot.life -= 0.015;
          if (shoot.life <= 0) {
            shoot = null;
            nextShoot = now + rnd(4000, 9000);
          }
        }
      } else if (kind === "motes") {
        for (const p of parts) {
          const x = p.x + Math.sin(t * 0.4 + p.ph) * 30;
          const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.s * 4);
          g.addColorStop(0, `rgba(255,246,214,${p.a})`);
          g.addColorStop(1, "rgba(255,246,214,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, p.y, p.s * 4, 0, 6.283);
          ctx.fill();
          p.y -= p.v;
          if (p.y < -20) {
            p.y = h + 20;
            p.x = rnd(0, w);
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [code, isDay]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[1]" />;
}
