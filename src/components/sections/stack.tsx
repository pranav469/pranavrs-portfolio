import { Marquee } from "@/components/motion/marquee";
import { skills } from "@/content/skills";
import { SectionHeader } from "./section-header";

export const allTools = [...new Set(Object.values(skills).flat())];

// Two rows scrolling in opposite directions; interleave so each row mixes categories.
const rowA = allTools.filter((_, i) => i % 2 === 0);
const rowB = allTools.filter((_, i) => i % 2 === 1);

function Tool({ name }: { name: string }) {
  return (
    <span className="rounded-full border border-rule bg-surface px-5 py-3 text-[clamp(15px,1.6vw,20px)] font-medium whitespace-nowrap">
      {name}
    </span>
  );
}

export function Stack() {
  return (
    <section id="stack" className="overflow-hidden py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1400px] px-6 sm:px-10">
        <SectionHeader
          index="03"
          eyebrow="Stack"
          lines={[`${allTools.length} tools`, "I ship with."]}
        />
      </div>
      <div className="flex flex-col gap-4">
        <Marquee duration={55}>
          {rowA.map((t) => (
            <Tool key={t} name={t} />
          ))}
        </Marquee>
        <Marquee duration={60} reverse>
          {rowB.map((t) => (
            <Tool key={t} name={t} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
