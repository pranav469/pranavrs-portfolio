import { Reveal } from "@/components/motion/reveal";
import { Apps } from "@/components/sections/apps";
import { Hero } from "@/components/sections/hero";
import { PhoneCarousel } from "@/components/sections/phone-carousel";
import { Stats } from "@/components/sections/stats";
import { Work } from "@/components/sections/work";

// Sections after Apps are placeholders until their phase (5–6).
const SECTIONS = [
  { id: "experience", title: "Experience" },
  { id: "stack", title: "Stack" },
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Stats />
      <PhoneCarousel />
      <Work />
      <Apps />
      {SECTIONS.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          className="flex min-h-screen flex-col justify-center border-t border-rule px-6 sm:px-10"
        >
          <Reveal>
            <span className="text-sm font-medium text-ink-2 tabular-nums">
              0{i + 3}
            </span>
            <h2 className="text-6xl font-semibold tracking-[-0.04em]">
              {s.title}
            </h2>
            <p className="mt-4 text-ink-2">
              Placeholder, built in a later phase.
            </p>
          </Reveal>
        </section>
      ))}
    </main>
  );
}
