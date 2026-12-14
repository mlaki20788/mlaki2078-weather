import { CSSProperties, MouseEvent, ReactNode } from "react";
import { cn } from "../utils/cn";

interface Props {
  title?: string;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
  delay?: number;
  action?: ReactNode;
}

/** Glass card with a cursor-following spotlight */
export default function Card({ title, icon, className, children, delay = 0, action }: Props) {
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const style: CSSProperties = { animationDelay: `${delay}ms` };

  return (
    <section
      onMouseMove={onMove}
      style={style}
      className={cn(
        "animate-fade-up group relative overflow-hidden rounded-[28px] border border-white/20 p-5 text-white",
        "bg-linear-to-br from-white/[0.16] via-white/[0.07] to-white/[0.03] backdrop-blur-2xl",
        "shadow-[0_10px_40px_-10px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.3)]",
        "transition-transform duration-300 hover:-translate-y-0.5",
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
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[13px] font-medium tracking-wide text-white/80">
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
