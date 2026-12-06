import { Reveal } from "@/components/motion/reveal";
import { Apps } from "@/components/sections/apps";
import { Education } from "@/components/sections/education";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { PhoneCarousel } from "@/components/sections/phone-carousel";
import { Stack } from "@/components/sections/stack";
import { Stats } from "@/components/sections/stats";
import { Work } from "@/components/sections/work";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Stats />
      <PhoneCarousel />
      <Work />
      <Apps />
      <Stack />
      <Experience />
      <Education />

      {/* Placeholder until Phase 6. */}
      <section
        id="contact"
        className="flex min-h-screen flex-col justify-center border-t border-rule px-6 sm:px-10"
      >
        <Reveal>
          <span className="text-sm font-medium text-ink-2 tabular-nums">
            06
          </span>
          <h2 className="text-6xl font-semibold tracking-[-0.04em]">Contact</h2>
          <p className="mt-4 text-ink-2">Placeholder, built in Phase 6.</p>
        </Reveal>
      </section>
    </main>
  );
}
