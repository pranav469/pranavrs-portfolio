import { Counter } from "@/components/motion/counter";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";

// Phase 1 preview: exercises the shell + motion helpers. Real sections replace this from Phase 2.
const SECTIONS = [
  { id: "work", title: "Work" },
  { id: "apps", title: "Apps" },
  { id: "experience", title: "Experience" },
  { id: "stack", title: "Stack" },
  { id: "contact", title: "Contact" },
];

const allSkills = Object.values(skills).flat();

export default function Home() {
  return (
    <main id="main">
      <section
        id="top"
        className="flex min-h-screen flex-col justify-center px-6 sm:px-10"
      >
        <p className="mb-6 text-sm font-medium text-brand">
          {profile.location}
        </p>
        <SplitHeading
          as="h1"
          trigger="load"
          lines={["Pranav RS", "Flutter Developer"]}
          className="text-[clamp(48px,9vw,140px)] leading-[0.95] font-semibold tracking-[-0.05em]"
        />
        <p className="mt-8 max-w-xl text-ink-2">{profile.summary}</p>
        <div className="mt-12 grid max-w-2xl grid-cols-2 gap-8 sm:grid-cols-4">
          <Counter
            to={2}
            suffix="+"
            className="text-4xl font-semibold tracking-tight"
          />
          <Counter
            to={5}
            suffix="+"
            className="text-4xl font-semibold tracking-tight"
          />
          <Counter
            to={500}
            suffix="+"
            className="text-4xl font-semibold tracking-tight"
          />
          <Counter
            to={5}
            decimals={1}
            className="text-4xl font-semibold tracking-tight"
          />
        </div>
      </section>

      <Marquee className="border-y border-rule py-5" duration={30}>
        {allSkills.map((s) => (
          <span
            key={s}
            className="text-xl font-medium whitespace-nowrap text-ink-2"
          >
            {s}
          </span>
        ))}
      </Marquee>

      {SECTIONS.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          className="flex min-h-screen flex-col justify-center border-b border-rule px-6 sm:px-10"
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
