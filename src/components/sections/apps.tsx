import { ArrowUpRight, Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { AppIcon } from "@/components/ui/app-icon";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { projects, type Project } from "@/content/projects";
import { SectionHeader } from "./section-header";

const liveApps = projects.filter((p) => p.live);
const shortTitle = (p: Project) => p.title.split(" — ")[0];

function StoreButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-canvas transition-opacity hover:opacity-85"
    >
      {label}
      <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  );
}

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
            src={project.images[0]}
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
            {playStore && <StoreButton href={playStore} label="Google Play" />}
            {appStore && <StoreButton href={appStore} label="App Store" />}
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

function BuiltIndex() {
  return (
    <div className="mt-32 sm:mt-40">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-[clamp(28px,3.6vw,52px)] leading-[1] font-semibold tracking-[-0.045em]">
          Everything I&apos;ve built
        </h3>
        <p className="text-ink-2">{projects.length} projects, newest first.</p>
      </Reveal>

      <ul className="border-t border-rule">
        {projects.map((p, i) => {
          const name = shortTitle(p);
          const external = p.links?.playStore ?? p.links?.appStore;
          return (
            <li key={p.slug} className="border-b border-rule">
              <a
                href={external ?? "#work"}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 px-2 py-5 transition-colors hover:bg-brand-soft sm:grid-cols-[3rem_1fr_14rem_5rem_auto] sm:px-4"
              >
                <span className="hidden text-sm text-ink-2 tabular-nums sm:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="col-start-1 flex items-center gap-3 sm:col-start-auto">
                  <AppIcon
                    title={name}
                    accent={p.accent}
                    src={p.icon}
                    className="h-9 w-9 text-sm"
                  />
                  <span className="text-lg font-semibold tracking-[-0.02em]">
                    {p.title}
                  </span>
                </span>
                <span className="col-span-2 col-start-1 row-start-2 text-sm text-ink-2 sm:col-span-1 sm:col-start-auto sm:row-start-auto">
                  {p.category}
                </span>
                <span className="hidden text-sm text-ink-2 tabular-nums sm:block">
                  {p.year}
                </span>
                <ArrowUpRight className="h-5 w-5 justify-self-end text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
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
      <BuiltIndex />
    </section>
  );
}
