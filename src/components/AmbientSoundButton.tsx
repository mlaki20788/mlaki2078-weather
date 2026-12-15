import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Condition, Lang, conditionOf } from "../lib/weather";
import { cn } from "../utils/cn";

export default function AmbientSoundButton({
  code,
  isDay,
  lang,
}: {
  code: number;
  isDay: boolean;
  lang: Lang;
}) {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const cond: Condition = conditionOf(code);

  const stopSound = () => {
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  };

  useEffect(() => {
    if (!playing) {
      stopSound();
      return;
    }

    stopSound();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.2);
    master.connect(ctx.destination);

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    if (cond === "rain" || cond === "drizzle" || cond === "storm") {
      filter.type = "bandpass";
      filter.frequency.value = 950;
      filter.Q.value = 0.6;
    } else if (cond === "snow" || cond === "fog" || cond === "cloudy") {
      filter.type = "lowpass";
      filter.frequency.value = 340;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = isDay ? 260 : 210;

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = isDay ? 174.61 : 130.81;
      oscGain.gain.value = 0.06;
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start();
    }

    noise.connect(filter);
    filter.connect(master);
    noise.start();

    return () => {
      stopSound();
    };
  }, [playing, cond, isDay]);

  const isFa = lang === "fa";

  return (
    <button
      onClick={() => setPlaying((p) => !p)}
      title={isFa ? "صدای محیطی آرامش‌بخش هوا" : "Ambient Weather Soundscape"}
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition",
        playing
          ? "border-emerald-300/60 bg-emerald-400/25 text-emerald-100 shadow-[0_0_20px_-4px_rgba(52,211,153,0.6)]"
          : "border-white/20 bg-white/10 text-white/85 hover:bg-white/20",
      )}
    >
      {playing ? (
        <>
          <Volume2 className="h-3.5 w-3.5 animate-pulse text-emerald-300" />
          <span>{isFa ? "صدای محیط: روشن" : "Sound: On"}</span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-white/70" />
          <span>{isFa ? "صدای محیط" : "Sound"}</span>
        </>
      )}
    </button>
  );
}
