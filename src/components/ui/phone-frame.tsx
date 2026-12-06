import Image from "next/image";
import { cn } from "@/lib/utils";

type PhoneFrameProps = {
  /** Screenshot path under /public. Omit to render a placeholder screen. */
  src?: string;
  alt: string;
  title: string;
  accent: string;
  /** Varies the placeholder layout and speed. */
  variant?: number;
  className?: string;
};

function MockScreen({
  title,
  accent,
  variant,
}: Pick<PhoneFrameProps, "title" | "accent"> & { variant: number }) {
  const copy = (
    <div className="space-y-3 p-4">
      <div className="flex items-center gap-2">
        <span className="h-8 w-8 rounded-full" style={{ background: accent }} />
        <span className="text-[13px] font-semibold">{title}</span>
      </div>
      <div
        className="h-24 rounded-2xl"
        style={{
          background: `linear-gradient(135deg, ${accent}, ${accent}55)`,
        }}
      />
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
          <span
            className="h-9 w-9 shrink-0 rounded-lg"
            style={{ background: `${accent}2e` }}
          />
          <div className="flex-1 space-y-1.5">
            <div
              className="h-2 rounded bg-neutral-300"
              style={{ width: `${72 - ((i * 7 + variant * 11) % 34)}%` }}
            />
            <div className="h-2 w-1/2 rounded bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  );
  // Two identical copies; the animation shifts by exactly one copy for a seamless loop.
  return (
    <div
      className="animate-pan text-neutral-900"
      style={{ animationDuration: `${22 + variant * 4}s` }}
    >
      {copy}
      {copy}
    </div>
  );
}

/** Device frame. Shows a real screenshot (slowly panned) or a generated placeholder. */
export function PhoneFrame({
  src,
  alt,
  title,
  accent,
  variant = 0,
  className,
}: PhoneFrameProps) {
  return (
    <div
      className={cn(
        "relative w-[220px] shrink-0 self-start rounded-[2.4rem] bg-neutral-900 p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] ring-1 ring-black/20",
        className,
      )}
    >
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.9rem] bg-[#eef0f4]">
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="220px"
            className="animate-img-pan object-cover"
          />
        ) : (
          <div role="img" aria-label={`${alt} (preview)`} className="h-full">
            <MockScreen title={title} accent={accent} variant={variant} />
          </div>
        )}
        <span
          aria-hidden
          className="absolute top-2 left-1/2 h-5 w-16 -translate-x-1/2 rounded-full bg-neutral-900"
        />
      </div>
    </div>
  );
}
