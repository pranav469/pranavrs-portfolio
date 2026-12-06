import Image from "next/image";
import { cn } from "@/lib/utils";
import { profile } from "@/content/profile";

/** Profile photo, or initials until /public/images/profile.jpg is provided (set profile.photo). */
export function Avatar({ className }: { className?: string }) {
  const initials = profile.name
    .split(" ")
    .map((w) => w[0])
    .join("");

  if (profile.photo) {
    return (
      <Image
        src={profile.photo}
        alt={profile.name}
        width={640}
        height={640}
        priority
        className={cn("rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center rounded-full bg-brand text-[0.75em] font-semibold text-on-brand",
        className,
      )}
    >
      {initials}
    </span>
  );
}
