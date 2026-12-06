import { Marquee } from "@/components/motion/marquee";
import { BackToTop } from "@/components/ui/back-to-top";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-rule pt-16">
      <Marquee duration={50} className="select-none">
        {Array.from({ length: 3 }).map((_, i) => (
          <span
            key={i}
            aria-hidden={i > 0}
            className="text-[clamp(64px,14vw,220px)] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap"
          >
            {profile.name} <span className="text-brand">—</span>
          </span>
        ))}
      </Marquee>
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-10 text-sm text-ink-2 sm:px-10">
        <p>
          © {profile.copyrightYear} {profile.name}. Built with Next.js, GSAP and
          three.js.
        </p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium transition-colors hover:text-brand"
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <BackToTop />
          </li>
        </ul>
      </div>
      <p className="mx-auto w-full max-w-[1400px] px-6 pb-8 text-xs text-ink-2/80 sm:px-10">
        3D fox: model by PixelMannen (
        <a
          className="underline hover:text-brand"
          href="https://creativecommons.org/publicdomain/zero/1.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC0
        </a>
        ), rigging and animation by tomkranis, glTF conversion by @AsoboStudio
        and @scurest (
        <a
          className="underline hover:text-brand"
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0
        </a>
        ).
      </p>
    </footer>
  );
}
