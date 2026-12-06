"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useId, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { ContactError, sendContact } from "@/lib/emailjs";

type Status = "idle" | "sending" | "success" | "error";

const THROTTLE_KEY = "contact-last-sent";
const THROTTLE_MS = 30_000;

const field =
  "w-full rounded-xl border border-rule bg-surface px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-ink-2/60 focus:border-brand aria-[invalid=true]:border-red-500";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

function validate(name: string, email: string, message: string): Errors {
  const errors: Errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.email = "Please enter a valid email address.";
  if (message.trim().length < 10)
    errors.message = "Please write at least a few words (10 characters).";
  return errors;
}

/** Contact form that sends through EmailJS. Used inline in #contact and inside the dialog. */
export function ContactForm({ className }: { className?: string }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [errorText, setErrorText] = useState("");
  const [showFallback, setShowFallback] = useState(true);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");

    // Honeypot: real visitors never fill this hidden field. Pretend success, send nothing.
    if (String(data.get("website") ?? "")) {
      setStatus("success");
      return;
    }

    const found = validate(name, email, message);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const last = Number(sessionStorage.getItem(THROTTLE_KEY) ?? 0);
    if (Date.now() - last < THROTTLE_MS) {
      setErrorText(
        "You just sent a message. Please wait a few seconds before sending another.",
      );
      setShowFallback(false);
      setStatus("error");
      return;
    }

    setShowFallback(true);
    setStatus("sending");
    try {
      await sendContact({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      sessionStorage.setItem(THROTTLE_KEY, String(Date.now()));
      formRef.current?.reset();
      setStatus("success");
    } catch (err) {
      setErrorText(
        err instanceof ContactError && err.kind === "config"
          ? "The form isn't set up yet."
          : "Couldn't send your message.",
      );
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div
        role="status"
        className={`rounded-2xl border border-rule bg-surface p-6 ${className ?? ""}`}
      >
        <CheckCircle2 className="h-8 w-8 text-brand" />
        <p className="mt-3 text-xl font-semibold tracking-[-0.02em]">
          Thanks, message sent.
        </p>
        <p className="mt-1 text-[15px] text-ink-2">
          I&apos;ll get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setErrors({});
          }}
          className="mt-4 text-sm font-semibold text-brand hover:underline"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className={`grid gap-4 ${className ?? ""}`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-name`} className="text-sm font-medium">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            placeholder="Your name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-err` : undefined}
            className={field}
          />
          {errors.name && (
            <p id={`${id}-name-err`} className="text-[13px] text-red-500">
              {errors.name}
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-email`} className="text-sm font-medium">
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-err` : undefined}
            className={field}
          />
          {errors.email && (
            <p id={`${id}-email-err`} className="text-[13px] text-red-500">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor={`${id}-message`} className="text-sm font-medium">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          required
          placeholder="A few lines about the project or role"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id}-message-err` : undefined}
          className={field}
        />
        {errors.message && (
          <p id={`${id}-message-err`} className="text-[13px] text-red-500">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot, hidden from people and assistive tech */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send message
            </>
          )}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-red-500">
          {status === "error" && (
            <>
              {errorText}{" "}
              {showFallback && (
                <>
                  Try again or{" "}
                  <a
                    className="font-semibold underline"
                    href={`mailto:${profile.email}`}
                  >
                    email me directly
                  </a>
                  .
                </>
              )}
            </>
          )}
        </p>
      </div>
    </form>
  );
}
