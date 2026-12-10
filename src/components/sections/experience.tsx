import { Download } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { SectionHeader } from "./section-header";

function Timeline() {
  return (
    <ol className="relative ml-2 border-l border-rule sm:ml-0">
      {experience.map((job) => {
        const current = job.period.includes("Present");
        return (
          <li
            key={job.company}
            className="relative pb-16 pl-8 last:pb-0 sm:pl-12"
          >
            <span
              aria-hidden
              className="absolute top-2.5 -left-[5px] flex h-2.5 w-2.5 rounded-full bg-brand"
            >
              {current && (
                <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
              )}
            </span>
            <Reveal className="grid gap-6 lg:grid-cols-[240px_1fr] lg:gap-12">
              <div>
                <p className="text-sm font-medium text-ink-2 tabular-nums">
                  {job.period}
                </p>
                {current && (
                  <span className="mt-2 inline-block rounded-full bg-brand-soft px-3 py-1 text-[12px] font-semibold text-brand">
                    Current
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-[clamp(24px,2.8vw,40px)] leading-[1.05] font-semibold tracking-[-0.04em]">
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-brand"
                  >
                    {job.company}
                  </a>
                </h3>
                <p className="mt-2 text-lg text-ink-2">{job.role}</p>
                <ul className="mt-6 space-y-3">
                  {job.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex gap-3 leading-relaxed text-ink-2"
                    >
                      <span
                        aria-hidden
                        className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand"
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

function Toolbox() {
  return (
    <div className="mt-32 sm:mt-40">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-[clamp(28px,3.6vw,52px)] leading-[1] font-semibold tracking-[-0.045em]">
          Toolbox
        </h3>
        <a
          href={profile.resume}
          download
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[15px] font-semibold text-canvas transition-transform duration-300 hover:-translate-y-0.5"
        >
          Download resume
          <Download className="h-4 w-4" />
        </a>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(skills).map(([category, tools], i) => (
          <Reveal key={category} delay={(i % 3) * 0.08}>
            <div className="h-full rounded-3xl border border-rule bg-surface p-6">
              <h4 className="text-sm font-medium text-ink-2">{category}</h4>
              <ul className="mt-4 flex flex-wrap gap-2">
                {tools.map((t) => (
                  <li
                    key={t}
                    className="rounded-full bg-brand-soft px-3 py-1 text-[13px] font-medium"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function Experience() {
  return (
    <section
      id="experience"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10 sm:py-32"
    >
      <SectionHeader
        index="04"
        eyebrow="Experience"
        lines={["Two teams,", "2+ years of shipping."]}
        description="From client projects at an agency to owning releases on a product team."
      />
      <Timeline />
      <Toolbox />
    </section>
  );
}
