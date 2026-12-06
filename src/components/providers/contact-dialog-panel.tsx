"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ContactForm } from "@/components/ui/contact-form";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";

const links = [
  ...socials.filter((s) => s.label !== "Website"),
  ...(profile.whatsapp
    ? [{ label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}` }]
    : []),
];

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

/** The "Let's talk" dialog. Loaded lazily; the form sends through EmailJS. */
export default function ContactDialogPanel({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold tracking-[-0.03em]">
            Tell me what you&apos;re building
          </DialogTitle>
          <DialogDescription>
            Send me a message and I&apos;ll reply by email, or reach me directly
            below.
          </DialogDescription>
        </DialogHeader>

        <ContactForm />

        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-rule pt-4 text-sm">
          <li>
            <a
              className="font-medium hover:text-brand"
              href={`mailto:${profile.email}`}
            >
              {profile.email}
            </a>
          </li>
          {links.map((l) => (
            <li key={l.label}>
              <a
                className="font-medium text-ink-2 hover:text-brand"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
