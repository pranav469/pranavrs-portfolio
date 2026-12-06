import Image from "next/image";
import { cn } from "@/lib/utils";

type AppIconProps = {
  title: string;
  accent: string;
  /** Icon path under /public. Omit for a generated initial tile. */
  src?: string;
  className?: string;
};

/** Rounded app icon, or an accent-coloured initial tile until the real icon is added. */
export function AppIcon({ title, accent, src, className }: AppIconProps) {
  const box = cn("shrink-0 overflow-hidden rounded-[22%]", className);
  if (src) {
    return (
      <Image
        src={src}
        alt={`${title} app icon`}
        width={128}
        height={128}
        className={cn(box, "object-cover")}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        box,
        "grid place-items-center font-semibold text-[#0b0d10]",
      )}
      style={{ background: `linear-gradient(135deg, ${accent}, ${accent}aa)` }}
    >
      {title.charAt(0)}
    </span>
  );
}
