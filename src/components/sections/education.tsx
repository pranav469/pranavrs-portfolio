import { Award, GraduationCap } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { certifications, education } from "@/content/education";
import { SectionHeader } from "./section-header";

export function Education() {
  return (
    <section
      id="education"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10 sm:py-32"
    >
      <SectionHeader
        index="05"
        eyebrow="Education"
        lines={["Learning,", "on paper and on the job."]}
      />
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal className="mb-6 flex items-center gap-2 text-sm font-medium text-ink-2">
            <GraduationCap className="h-4 w-4" />
            Education
          </Reveal>
          <ul className="border-t border-rule">
            {education.map((e) => (
              <li key={e.title} className="border-b border-rule py-6">
                <Reveal>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="text-xl font-semibold tracking-[-0.03em]">
                      {e.title}
                    </h3>
                    <span className="text-sm text-ink-2 tabular-nums">
                      {e.period}
                    </span>
                  </div>
                  <p className="mt-2 text-ink-2">{e.school}</p>
                  <p className="mt-1 text-sm font-medium">{e.result}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Reveal className="mb-6 flex items-center gap-2 text-sm font-medium text-ink-2">
            <Award className="h-4 w-4" />
            Certifications
          </Reveal>
          <ul className="border-t border-rule">
            {certifications.map((c) => (
              <li key={c} className="border-b border-rule py-6">
                <Reveal>
                  <p className="text-xl font-semibold tracking-[-0.03em]">
                    {c}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
