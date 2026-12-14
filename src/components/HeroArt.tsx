import { conditionOf } from "../lib/weather";

type Tone = "light" | "mid" | "dark";

function Cloud({
  x,
  y,
  s = 1,
  tone = "light",
  delay = 0,
  slow = false,
}: {
  x: number;
  y: number;
  s?: number;
  tone?: Tone;
  delay?: number;
  slow?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={slow ? "animate-float-x" : "animate-float"} style={{ animationDelay: `${delay}s` }}>
        <g fill={`url(#cloud-${tone})`}>
          <rect x="10" y="60" width="190" height="50" rx="25" />
          <circle cx="65" cy="62" r="38" />
          <circle cx="115" cy="45" r="48" />
          <circle cx="165" cy="70" r="32" />
        </g>
        {/* soft highlight */}
        <path
          d="M78 36 C 96 14, 130 10, 148 28"
          fill="none"
          stroke="#fff"
          strokeOpacity={tone === "dark" ? 0.18 : 0.7}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Sun({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 2.5} fill="url(#sun-glow)" />
      <g className="animate-spin-slow" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <rect
            key={i}
            x={cx - 4}
            y={cy - r - (i % 2 ? 26 : 38)}
            width="8"
            height={i % 2 ? 14 : 26}
            rx="4"
            fill="#fff3b0"
            opacity={i % 2 ? 0.65 : 0.95}
            transform={`rotate(${i * 22.5} ${cx} ${cy})`}
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="url(#sun-core)" />
      <ellipse cx={cx - r * 0.3} cy={cy - r * 0.35} rx={r * 0.35} ry={r * 0.2} fill="#fff" opacity="0.45" transform={`rotate(-30 ${cx - r * 0.3} ${cy - r * 0.35})`} />
    </g>
  );
}

function Moon({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 2.4} fill="url(#moon-glow)" />
      <mask id="crescent">
        <rect x="0" y="0" width="400" height="400" fill="#fff" />
        <circle cx={cx + r * 0.55} cy={cy - r * 0.3} r={r * 0.92} fill="#000" />
      </mask>
      <g mask="url(#crescent)">
        <circle cx={cx} cy={cy} r={r} fill="url(#moon-core)" />
        <circle cx={cx - r * 0.35} cy={cy + r * 0.25} r={r * 0.16} fill="#c7cbe8" opacity="0.6" />
        <circle cx={cx - r * 0.1} cy={cy - r * 0.45} r={r * 0.1} fill="#c7cbe8" opacity="0.6" />
        <circle cx={cx - r * 0.55} cy={cy - r * 0.1} r={r * 0.08} fill="#c7cbe8" opacity="0.6" />
      </g>
    </g>
  );
}

function Sparkles() {
  const pts = [
    [60, 70, 7],
    [330, 60, 5],
    [350, 190, 6],
    [40, 220, 4],
    [150, 30, 4],
    [300, 280, 5],
  ];
  return (
    <g fill="#fff">
      {pts.map(([x, y, r], i) => (
        <path
          key={i}
          className="animate-twinkle"
          style={{ animationDelay: `${i * 0.5}s` }}
          d={`M${x} ${y - r * 2} Q${x} ${y} ${x + r * 2} ${y} Q${x} ${y} ${x} ${y + r * 2} Q${x} ${y} ${x - r * 2} ${y} Q${x} ${y} ${x} ${y - r * 2}Z`}
        />
      ))}
    </g>
  );
}

function Drops({ n, y0, x0, x1, color = "#9ee0ff" }: { n: number; y0: number; x0: number; x1: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth="5" strokeLinecap="round">
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + ((x1 - x0) / (n - 1)) * i;
        const y = y0 + (i % 3) * 14;
        return (
          <line
            key={i}
            className="animate-drop"
            x1={x}
            y1={y}
            x2={x - 5}
            y2={y + 16}
            style={{ animationDelay: `${(i * 0.23) % 1.1}s` }}
          />
        );
      })}
    </g>
  );
}

function Flakes({ n, y0, x0, x1 }: { n: number; y0: number; x0: number; x1: number }) {
  return (
    <g fill="#fff">
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + ((x1 - x0) / (n - 1)) * i;
        return (
          <circle
            key={i}
            className="animate-flake"
            cx={x}
            cy={y0 + (i % 3) * 10}
            r={3 + (i % 3)}
            style={{ animationDelay: `${(i * 0.37) % 3}s` }}
          />
        );
      })}
    </g>
  );
}

export default function HeroArt({ code, isDay }: { code: number; isDay: boolean }) {
  const c = conditionOf(code);

  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full overflow-visible drop-shadow-[0_30px_40px_rgba(0,0,0,0.28)]"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cloud-light" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="110">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d8ee" />
        </linearGradient>
        <linearGradient id="cloud-mid" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="110">
          <stop offset="0" stopColor="#e6eefb" />
          <stop offset="1" stopColor="#9db2d0" />
        </linearGradient>
        <linearGradient id="cloud-dark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="110">
          <stop offset="0" stopColor="#9aa9c2" />
          <stop offset="1" stopColor="#47546f" />
        </linearGradient>
        <radialGradient id="sun-core" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset="0.45" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#ff8a1f" />
        </radialGradient>
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor="#ffe9a0" stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#ffc24d" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffc24d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-core" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9defa" />
        </radialGradient>
        <radialGradient id="moon-glow">
          <stop offset="0" stopColor="#c7d2fe" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c7d2fe" stopOpacity="0" />
        </radialGradient>
      </defs>

      {c === "clear" && (isDay ? <Sun cx={200} cy={200} r={80} /> : (
        <>
          <Sparkles />
          <Moon cx={190} cy={200} r={90} />
        </>
      ))}

      {c === "partly" && (
        <>
          {isDay ? <Sun cx={255} cy={140} r={62} /> : (
            <>
              <Sparkles />
              <Moon cx={250} cy={140} r={66} />
            </>
          )}
          <Cloud x={40} y={150} s={1.75} tone="light" />
        </>
      )}

      {c === "cloudy" && (
        <>
          <Cloud x={150} y={70} s={1.3} tone="mid" slow delay={1} />
          <Cloud x={25} y={150} s={1.85} tone="light" />
        </>
      )}

      {c === "fog" && (
        <>
          <Cloud x={60} y={60} s={1.6} tone="mid" />
          <g fill="#fff">
            {[
              [70, 270, 260, 0.7, 0],
              [110, 298, 220, 0.5, 1.2],
              [60, 326, 250, 0.4, 2.2],
              [120, 354, 190, 0.3, 0.6],
            ].map(([x, y, w, o, d], i) => (
              <rect key={i} x={x} y={y} width={w} height="14" rx="7" opacity={o} className="animate-fog" style={{ animationDelay: `${d}s` }} />
            ))}
          </g>
        </>
      )}

      {(c === "rain" || c === "drizzle") && (
        <>
          <Cloud x={45} y={40} s={1.75} tone="dark" />
          <Drops n={c === "rain" ? 10 : 6} y0={250} x0={100} x1={310} />
        </>
      )}

      {c === "snow" && (
        <>
          <Cloud x={45} y={40} s={1.75} tone="mid" />
          <Flakes n={10} y0={250} x0={100} x1={310} />
        </>
      )}

      {c === "storm" && (
        <>
          <Cloud x={45} y={30} s={1.75} tone="dark" />
          <Drops n={6} y0={250} x0={90} x1={320} />
          <polygon
            className="animate-bolt"
            points="215,215 160,310 200,310 178,385 258,282 214,282 240,215"
            fill="#ffe14d"
            stroke="#fff6b0"
            strokeWidth="3"
            strokeLinejoin="round"
            style={{ filter: "drop-shadow(0 0 14px rgba(255,225,77,.9))" }}
          />
        </>
      )}
    </svg>
  );
}
