import { Reveal } from "@/components/motion/reveal";
import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";

// Sections after Stats are placeholders until their phase (3–6).
const SECTIONS = [
  { id: "work", title: "Work" },
  { id: "apps", title: "Apps" },
  { id: "experience", title: "Experience" },
  { id: "stack", title: "Stack" },
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Stats />
      {SECTIONS.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          className="flex min-h-screen flex-col justify-center border-t border-rule px-6 sm:px-10"
        >
          <Reveal>
            <span className="text-sm font-medium text-ink-2 tabular-nums">
              0{i + 1}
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
