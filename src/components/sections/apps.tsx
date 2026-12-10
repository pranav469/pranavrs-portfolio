import { Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { AppIcon } from "@/components/ui/app-icon";
import { AppStoreLink } from "@/components/ui/app-store-link";
import { PlayStoreLink } from "@/components/ui/play-store-link";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { projects, type Project } from "@/content/projects";
import { SectionHeader } from "./section-header";

const liveApps = projects.filter((p) => p.live);
const shortTitle = (p: Project) => p.title.split(" — ")[0];

function AppCard({ project, index }: { project: Project; index: number }) {
  const name = shortTitle(project);
  const { playStore, appStore } = project.links ?? {};

  return (
    <Reveal delay={index * 0.08} className="h-full">
      <article className="group flex h-full flex-col rounded-3xl border border-rule bg-surface p-6 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1">
        <div className="flex items-center gap-4">
          <AppIcon
            title={name}
            accent={project.accent}
            src={project.icon}
            className="h-14 w-14 text-2xl"
          />
          <div className="min-w-0">
            <h3 className="truncate text-xl font-semibold tracking-[-0.03em]">
              {name}
            </h3>
            <p className="truncate text-sm text-ink-2">{project.category}</p>
          </div>
        </div>

        <div
          className="relative mt-6 h-64 overflow-hidden rounded-2xl"
          style={{ background: `${project.accent}1f` }}
        >
          <PhoneFrame
            alt={`${name} screen`}
            title={name}
            accent={project.accent}
            variant={index}
            className="absolute top-8 left-1/2 -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-2"
          />
        </div>

        <div className="mt-6 flex flex-1 flex-col justify-end gap-4">
          {project.stats && (
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
              {project.stats.downloads && (
                <span>{project.stats.downloads} downloads</span>
              )}
              {project.stats.rating && (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-current text-brand" />
                  {project.stats.rating}
                </span>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {playStore && <PlayStoreLink href={playStore} name={name} />}
            {appStore && <AppStoreLink href={appStore} name={name} />}
            {!playStore && !appStore && (
              <span className="text-[13px] text-ink-2">
                Store links coming soon
              </span>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Apps() {
  return (
    <section
      id="apps"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10 sm:py-32"
    >
      <SectionHeader
        index="02"
        eyebrow="On the stores"
        lines={[`${liveApps.length} apps live`, "on the stores right now."]}
        description="Published on Google Play and the App Store, built, released and maintained end to end."
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {liveApps.map((p, i) => (
          <AppCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}
