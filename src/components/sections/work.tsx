import { Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { AppStoreLink } from "@/components/ui/app-store-link";
import { PlayStoreLink } from "@/components/ui/play-store-link";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { projects, type Project } from "@/content/projects";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./section-header";

function CaseStudy({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const shots = project.images.length
    ? project.images.slice(0, 2)
    : [undefined, undefined];
  const shortTitle = project.title.split(" — ")[0];
  const multiFlow = (project.flows?.length ?? 0) > 1;
  const isStatic = (src?: string) =>
    !!src && !!project.staticImages?.includes(src);

  return (
    <article className="grid items-center gap-12 border-t border-rule py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
      <Reveal className={flip ? "lg:order-2" : undefined}>
        <div className="mb-6 flex items-center gap-3 text-sm font-medium text-ink-2">
          <span className="tabular-nums">0{index + 1}</span>
          <span className="h-px w-8 bg-rule" />
          <span>
            {project.category} · {project.year}
          </span>
        </div>
        <h3 className="text-[clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-0.04em]">
          {project.title}
        </h3>
        <p className="mt-4 text-lg text-ink-2">{project.tagline}</p>

        {project.stats && (
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stats.downloads && (
              <Badge variant="outline">
                {project.stats.downloads} downloads
              </Badge>
            )}
            {project.stats.rating && (
              <Badge variant="outline">
                <Star className="fill-current" />
                {project.stats.rating} rating
              </Badge>
            )}
          </div>
        )}

        <ul className="mt-8 space-y-3">
          {project.bullets.map((b) => (
            <li key={b} className="flex gap-3 leading-relaxed text-ink-2">
              <span
                aria-hidden
                className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand"
              />
              {b}
            </li>
          ))}
        </ul>

        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Technologies">
          {project.tech.map((t) => (
            <li
              key={t}
              className="rounded-full bg-brand-soft px-3 py-1 text-[13px] font-medium text-brand"
            >
              {t}
            </li>
          ))}
        </ul>

        {(project.links?.playStore || project.links?.appStore) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.links.playStore && (
              <PlayStoreLink href={project.links.playStore} name={shortTitle} />
            )}
            {project.links.appStore && (
              <AppStoreLink href={project.links.appStore} name={shortTitle} />
            )}
          </div>
        )}
      </Reveal>

      <Reveal
        delay={0.15}
        className={`relative flex justify-center gap-6 rounded-[2rem] bg-brand-soft/40 px-6 py-12 sm:gap-8 ${flip ? "lg:order-1" : ""}`}
      >
        {project.flows?.map((slides, i) => (
          <PhoneFrame
            key={slides[0]}
            slides={slides}
            panSlides={project.panImages}
            slideOverlays={project.slideOverlays}
            alt={`${shortTitle} screen`}
            title={shortTitle}
            accent={project.accent}
            className={
              multiFlow ? cn("hidden sm:block", i === 1 && "mt-12") : undefined
            }
          />
        ))}
        {/* Phones have room for one device: it plays every flow in order. */}
        {multiFlow && (
          <PhoneFrame
            slides={project.flows!.flat()}
            panSlides={project.panImages}
            slideOverlays={project.slideOverlays}
            alt={`${shortTitle} screen`}
            title={shortTitle}
            accent={project.accent}
            className="sm:hidden"
          />
        )}
        {(project.flows ? [] : shots).map((src, i) => (
          <PhoneFrame
            key={src ?? i}
            src={src}
            alt={`${shortTitle} screen ${i + 1}`}
            title={shortTitle}
            accent={project.accent}
            variant={index + i * 2}
            scroll={!isStatic(src)}
            fixedFooter={src && !isStatic(src) ? project.footer : undefined}
            fixedHeader={src && !isStatic(src) ? project.header : undefined}
            className={i === 1 ? "mt-12 hidden sm:block" : undefined}
          />
        ))}
      </Reveal>
    </article>
  );
}

export function Work() {
  return (
    <section
      id="work"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10 sm:py-32"
    >
      <SectionHeader
        index="01"
        eyebrow="Selected work"
        lines={["Four apps,", "shipped to real users."]}
        description="Healthcare, recruitment and call management: built in Flutter, with native Android code and payments where the product needed it."
      />
      {projects.map((p, i) => (
        <CaseStudy key={p.slug} project={p} index={i} />
      ))}
    </section>
  );
}
