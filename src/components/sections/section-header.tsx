import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

type SectionHeaderProps = {
  index: string;
  eyebrow: string;
  lines: string[];
  description?: string;
};

export function SectionHeader({
  index,
  eyebrow,
  lines,
  description,
}: SectionHeaderProps) {
  return (
    <header className="mb-16 sm:mb-24">
      <Reveal className="mb-6 flex items-center gap-3 text-sm font-medium text-ink-2">
        <span className="tabular-nums">{index}</span>
        <span className="h-px w-8 bg-rule" />
        <span>{eyebrow}</span>
      </Reveal>
      <SplitHeading
        lines={lines}
        className="text-[clamp(36px,5.5vw,84px)] leading-[1] font-semibold tracking-[-0.045em]"
      />
      {description && (
        <Reveal delay={0.2} className="mt-6 max-w-xl">
          <p className="text-lg leading-relaxed text-ink-2">{description}</p>
        </Reveal>
      )}
    </header>
  );
}
