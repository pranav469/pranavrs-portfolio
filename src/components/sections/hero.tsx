import { ArrowDownRight, Download } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ScrollMarquee } from "@/components/motion/scroll-marquee";
import { SplitHeading } from "@/components/motion/split-heading";
import { profile } from "@/content/profile";
import { HeroPortrait } from "./hero-portrait";

const TICKER = Array.from({ length: 2 });

export function Hero() {
  const { hero } = profile;
  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col justify-between pt-28"
    >
      <div className="mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-10 px-6 sm:px-10 lg:grid-cols-[1fr_minmax(240px,340px)_1fr] lg:gap-12">
        <div className="order-2 lg:order-1 lg:text-right">
          <Reveal
            onLoad
            className="mb-5 flex flex-wrap items-center gap-3 lg:justify-end"
          >
            <span className="rounded-full border border-rule px-3 py-1 text-[13px] font-medium text-ink-2">
              {hero.eyebrow}
            </span>
            <span className="flex items-center gap-2 text-[13px] font-medium text-ink-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-brand" />
              </span>
              Available
            </span>
          </Reveal>
          <SplitHeading
            as="h1"
            trigger="load"
            lines={[...hero.headline]}
            className="text-[clamp(30px,2.9vw,42px)] leading-[1.05] font-semibold tracking-[-0.04em]"
          />
        </div>

        <Reveal
          onLoad
          delay={0.2}
          className="order-1 mx-auto w-full max-w-[240px] sm:max-w-[300px] lg:order-2 lg:w-[min(340px,36svh)]"
        >
          <HeroPortrait />
        </Reveal>

        <div className="order-3">
          <Reveal onLoad delay={0.3}>
            <p className="font-mono text-sm font-medium text-brand">
              {hero.label}
            </p>
            <p className="mt-2 max-w-sm text-[17px] leading-relaxed text-ink-2">
              {hero.sub}
            </p>
          </Reveal>
          <Reveal onLoad delay={0.4} className="mt-6 flex flex-wrap gap-3">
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
              Resume
              <Download className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </div>

      <ScrollMarquee className="mt-4 pb-2 select-none">
        {TICKER.map((_, i) => (
          <span
            key={i}
            aria-hidden
            className="pr-[0.3em] text-[clamp(48px,10vw,160px)] leading-[1.05] font-semibold tracking-[-0.05em] whitespace-nowrap text-ink"
          >
            {profile.name} <span className="text-brand">—</span> Flutter
            developer <span className="text-brand">—</span>
          </span>
        ))}
      </ScrollMarquee>
      <p className="sr-only">
        {profile.name}, Flutter developer in {profile.location}.
      </p>
    </section>
  );
}
