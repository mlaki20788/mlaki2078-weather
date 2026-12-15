import { CSSProperties, MouseEvent, ReactNode, useState } from "react";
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

/** Glass card with cursor-following spotlight and subtle 3D perspective tilt */
export default function Card({ title, icon, className, children, delay = 0, action, tilt = true }: Props) {
  const [tiltTransform, setTiltTransform] = useState<string>("");

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    e.currentTarget.style.setProperty("--mx", `${x}px`);
    e.currentTarget.style.setProperty("--my", `${y}px`);

    if (tilt && window.innerWidth >= 768) {
      const px = (x / r.width - 0.5) * 2; // -1 to 1
      const py = (y / r.height - 0.5) * 2;
      const rotX = (-py * 2.5).toFixed(2);
      const rotY = (px * 2.5).toFixed(2);
      setTiltTransform(`perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-2px)`);
    }
  };

  const onLeave = () => {
    setTiltTransform("");
  };

  const style: CSSProperties = {
    animationDelay: `${delay}ms`,
    transform: tiltTransform || undefined,
  };

  return (
    <section
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={style}
      className={cn(
        "animate-fade-up group relative overflow-hidden rounded-[24px] sm:rounded-[28px] border border-white/20 p-4 sm:p-5 text-white",
        "bg-linear-to-br from-white/[0.16] via-white/[0.07] to-white/[0.03] backdrop-blur-2xl",
        "shadow-[0_10px_40px_-10px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.3)]",
        "transition-[transform,box-shadow] duration-200 ease-out will-change-transform",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.18), transparent 60%)",
        }}
      />
      <div className="relative">
        {(title || action) && (
          <div className="mb-3.5 sm:mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xs sm:text-[13px] font-medium tracking-wide text-white/80">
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
