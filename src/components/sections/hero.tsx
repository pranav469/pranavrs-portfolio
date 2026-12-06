import { ArrowDownRight, Download } from "lucide-react";
import { Avatar } from "@/components/layout/avatar";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { profile } from "@/content/profile";

const TICKER = Array.from({ length: 4 });

export function Hero() {
  const { hero } = profile;
  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-between pt-32"
    >
      <div className="mx-auto grid w-full max-w-[1400px] flex-1 content-center gap-12 px-6 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <Reveal onLoad className="mb-8 flex flex-wrap items-center gap-4">
            <span className="rounded-full border border-rule px-3 py-1 text-[13px] font-medium text-ink-2">
              {hero.eyebrow}
            </span>
            <span className="flex items-center gap-2 text-[13px] font-medium text-ink-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-brand" />
              </span>
              {profile.availability}
            </span>
          </Reveal>

          <SplitHeading
            as="h1"
            trigger="load"
            lines={[...hero.headline]}
            className="text-[clamp(40px,7.2vw,116px)] leading-[0.98] font-semibold tracking-[-0.05em]"
          />

          <Reveal onLoad delay={0.35} className="mt-10 max-w-xl">
            <p className="text-lg leading-relaxed text-ink-2">{hero.sub}</p>
          </Reveal>

          <Reveal onLoad delay={0.45} className="mt-8 flex flex-wrap gap-3">
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[15px] font-semibold text-canvas transition-transform duration-300 hover:-translate-y-0.5"
            >
              See my work
              <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <a
              href={profile.resume}
              download
              className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-6 py-3 text-[15px] font-semibold transition-colors hover:border-ink"
            >
              Résumé
              <Download className="h-4 w-4" />
            </a>
          </Reveal>
        </div>

        <Reveal onLoad delay={0.3} className="flex flex-col gap-6 lg:items-end">
          <Avatar className="h-40 w-40 animate-float text-6xl sm:h-56 sm:w-56 sm:text-8xl lg:h-72 lg:w-72" />
          <div className="max-w-xs lg:text-right">
            <p className="font-mono text-sm font-medium text-brand">
              {hero.label}
            </p>
            <p className="mt-1 text-[15px] text-ink-2">{hero.labelLine}</p>
          </div>
        </Reveal>
      </div>

      <Marquee className="mt-16 border-y border-rule py-5" duration={36}>
        {TICKER.map((_, i) => (
          <span
            key={i}
            className="text-[clamp(28px,4.5vw,60px)] font-semibold tracking-[-0.04em] whitespace-nowrap"
          >
            {profile.name} <span className="text-brand">—</span>{" "}
            <span className="text-ink-2">Flutter developer</span>{" "}
            <span className="text-brand">—</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
