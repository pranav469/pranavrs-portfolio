import { ArrowUpRight, Download } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ContactButton } from "@/components/ui/contact-button";
import { CopyEmail } from "@/components/ui/copy-email";
import { LocalTime } from "@/components/ui/local-time";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { SectionHeader } from "./section-header";

const links = [
  ...socials.filter((s) => s.label !== "Website"),
  ...(profile.whatsapp
    ? [{ label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}` }]
    : []),
];

export function Contact() {
  return (
    <section
      id="contact"
      className="mx-auto w-full max-w-[1400px] px-6 py-24 sm:px-10 sm:py-32"
    >
      <SectionHeader
        index="06"
        eyebrow="Contact"
        lines={["Let's work", "together."]}
        description="Hiring for a Flutter role, or have an app to build? Send a note and I'll get back to you."
      />

      <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr] lg:gap-24">
        <Reveal>
          <a
            href={`mailto:${profile.email}`}
            className="block text-[clamp(24px,3.6vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em] break-words transition-colors hover:text-brand"
          >
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CopyEmail />
            <a
              href={profile.resume}
              download
              className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-ink"
            >
              <Download className="h-4 w-4" />
              Résumé
            </a>
          </div>
          <div className="mt-10">
            <ContactButton>Tell me what you&apos;re building</ContactButton>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <dl className="grid gap-6 border-b border-rule pb-8 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-2">Status</dt>
              <dd className="mt-1 flex items-center gap-2 font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-brand" />
                </span>
                {profile.availability}
              </dd>
            </div>
            <div>
              <dt className="text-ink-2">Local time · {profile.location}</dt>
              <dd className="mt-1 font-medium">
                <LocalTime />
              </dd>
            </div>
          </dl>
          <ul>
            {links.map((l) => (
              <li key={l.label} className="border-b border-rule">
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-5 text-xl font-semibold tracking-[-0.02em] transition-colors hover:text-brand"
                >
                  {l.label}
                  <ArrowUpRight className="h-5 w-5 text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
