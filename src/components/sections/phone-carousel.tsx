import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { projects } from "@/content/projects";

/** Every screenshot of every app; a project without screenshots contributes one placeholder. */
const screens = projects.flatMap((p) =>
  (p.images.length ? p.images : [undefined]).map((src, i) => ({
    key: `${p.slug}-${i}`,
    src,
    title: p.title.split(" — ")[0],
    accent: p.accent,
    variant: i + projects.indexOf(p),
  })),
);

export function PhoneCarousel() {
  return (
    <section
      aria-labelledby="screens-title"
      className="overflow-hidden py-24 sm:py-32"
    >
      <div className="mx-auto mb-14 w-full max-w-[1400px] px-6 sm:px-10">
        <Reveal>
          <p className="mb-4 text-sm font-medium text-ink-2">Hover to pause</p>
          <h2
            id="screens-title"
            className="text-[clamp(32px,4.5vw,64px)] leading-[1] font-semibold tracking-[-0.045em]"
          >
            Real screens, at real phone size.
          </h2>
        </Reveal>
      </div>
      <Marquee duration={70} className="py-6">
        {screens.map((s) => (
          <PhoneFrame
            key={s.key}
            src={s.src}
            alt={`${s.title} app screen`}
            title={s.title}
            accent={s.accent}
            variant={s.variant}
          />
        ))}
      </Marquee>
    </section>
  );
}
