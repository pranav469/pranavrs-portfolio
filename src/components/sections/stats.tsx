import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { profile } from "@/content/profile";

export function Stats() {
  return (
    <section
      aria-label="Highlights"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10"
    >
      <p className="mx-auto max-w-md text-center text-lg text-ink-2">
        {profile.hero.intro}
      </p>
      <Reveal className="mt-12 grid grid-cols-2 gap-y-12 border-t border-rule pt-12 lg:grid-cols-4">
        {profile.stats.map((s) => (
          <div
            key={s.label}
            className="text-center lg:border-l lg:border-rule lg:first:border-l-0"
          >
            <Counter
              to={s.to}
              suffix={s.suffix}
              decimals={s.decimals}
              className="text-[clamp(48px,6vw,88px)] leading-none font-semibold tracking-[-0.05em] tabular-nums"
            />
            <p className="mt-3 text-sm font-medium text-ink-2">{s.label}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
