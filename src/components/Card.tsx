import { CSSProperties, MouseEvent, ReactNode, TouchEvent, useState } from "react";
import { cn } from "../utils/cn";

interface Props {
  title?: string;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
  delay?: number;
  action?: ReactNode;
  tilt?: boolean;
}

/** Glass card with cursor & touch spotlight + smooth 3D perspective tilt */
export default function Card({ title, icon, className, children, delay = 0, action, tilt = true }: Props) {
  const [tiltTransform, setTiltTransform] = useState<string>("");
  const [touchActive, setTouchActive] = useState(false);

  const applyTilt = (clientX: number, clientY: number, el: HTMLElement, strength = 2.6) => {
    const r = el.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);

    if (tilt) {
      const px = Math.max(-1, Math.min(1, (x / r.width - 0.5) * 2));
      const py = Math.max(-1, Math.min(1, (y / r.height - 0.5) * 2));
      const rotX = (-py * strength).toFixed(2);
      const rotY = (px * strength).toFixed(2);
      setTiltTransform(`perspective(950px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01,1.01,1.01)`);
    }
  };

  const onMove = (e: MouseEvent<HTMLElement>) => {
    applyTilt(e.clientX, e.clientY, e.currentTarget, 2.5);
  };

  const onTouchMove = (e: TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    setTouchActive(true);
    applyTilt(t.clientX, t.clientY, e.currentTarget, 3.2);
  };

  const resetTilt = () => {
    setTiltTransform("");
    setTouchActive(false);
  };

  const style: CSSProperties = {
    animationDelay: `${delay}ms`,
    transform: tiltTransform || undefined,
  };

  return (
    <section
      onMouseMove={onMove}
      onMouseLeave={resetTilt}
      onTouchStart={onTouchMove}
      onTouchMove={onTouchMove}
      onTouchEnd={resetTilt}
      onTouchCancel={resetTilt}
      style={style}
      className={cn(
        "animate-fade-up group relative overflow-hidden rounded-[26px] sm:rounded-[28px] border border-white/25 p-4 sm:p-5 text-white",
        "bg-linear-to-br from-white/[0.17] via-white/[0.08] to-white/[0.03] backdrop-blur-2xl",
        "shadow-[0_12px_42px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]",
        "transition-[transform,box-shadow] duration-200 ease-out will-change-transform",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          touchActive ? "opacity-100" : "opacity-0 group-hover:opacity-100",
        )}
        style={{
          background:
            "radial-gradient(280px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.22), transparent 62%)",
        }}
      />
      <div className="relative">
        {(title || action) && (
          <div className="mb-3.5 sm:mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xs sm:text-[13px] font-medium tracking-wide text-white/85">
              {icon}
              {title}
            </h2>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
