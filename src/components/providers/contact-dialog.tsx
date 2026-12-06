"use client";

import { Mail } from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";

const ContactDialogContext = createContext<{ open: () => void }>({
  open: () => {},
});

export const useContactDialog = () => useContext(ContactDialogContext);

const field =
  "w-full rounded-xl border border-rule bg-surface px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-ink-2/60 focus:border-brand";

/** Owns the "Let's talk" dialog. The form composes a mailto: link, so no backend is needed. */
export function ContactDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ open: () => setIsOpen(true) }), []);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const from = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${message}\n\n— ${name} (${from})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setIsOpen(false);
  };

  const links = [
    ...socials.filter((s) => s.label !== "Website"),
    ...(profile.whatsapp
      ? [{ label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}` }]
      : []),
  ];

  return (
    <ContactDialogContext value={value}>
      {children}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold tracking-[-0.03em]">
              Tell me what you&apos;re building
            </DialogTitle>
            <DialogDescription>
              Opens your email app with the message ready to send, or reach me
              directly below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="grid gap-3">
            <label className="grid gap-1.5 text-sm font-medium">
              Name
              <input
                name="name"
                required
                autoComplete="name"
                className={field}
                placeholder="Your name"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className={field}
                placeholder="you@company.com"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Message
              <textarea
                name="message"
                required
                rows={4}
                className={field}
                placeholder="A few lines about the project or role"
              />
            </label>
            <button
              type="submit"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4" />
              Compose email
            </button>
          </form>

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
    </ContactDialogContext>
  );
}
