"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useContactDialog } from "@/components/providers/contact-dialog";
import { projects } from "@/content/projects";
import { whenPreloaderDone } from "@/lib/preloader";
import { scrollToHash } from "@/lib/scroll";
import { Pixel } from "./pixel";

const DISMISSED_KEY = "pixel-dismissed";
const liveCount = projects.filter((p) => p.live).length;

const STEPS = [
  {
    id: "top",
    text: "Hi, I'm Pixel, Pranav's guide. He builds Flutter apps people actually use.",
  },
  {
    id: "work",
    text: "Four apps to start with, from patient healthcare to recruiter call tracking.",
  },
  {
    id: "apps",
    text: `${liveCount} are live on the stores. Qurocare has 500+ downloads and a 5.0 rating.`,
  },
  {
    id: "stack",
    text: "Bloc, GraphQL, Firebase, native Android: the tools he ships with.",
  },
  {
    id: "experience",
    text: "2+ years across DataValley and 4Labs, including owning store releases.",
  },
  {
    id: "education",
    text: "A BSc in Computer Science, plus Flutter and Git courses.",
  },
  { id: "contact", text: "That's the tour. Like what you see? Say hi." },
] as const;

type Mode = "idle" | "invite" | "tour";

const btn =
  "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors";

/** Floating guide. Offers a tour after the intro; the tour scrolls section by section. */
export function Mascot() {
  const { open: openContact } = useContactDialog();
  const [mode, setMode] = useState<Mode>("idle");
  const [step, setStep] = useState(0);
  const [walking, setWalking] = useState(false);
  const walkTimer = useRef<number | undefined>(undefined);

  // Offer the tour a few seconds after the preloader, unless dismissed this session.
  useEffect(() => {
    if (sessionStorage.getItem(DISMISSED_KEY) === "1") return;
    let timer: number | undefined;
    const stop = whenPreloaderDone(() => {
      timer = window.setTimeout(
        () => setMode((m) => (m === "idle" ? "invite" : m)),
        3500,
      );
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(walkTimer.current), []);

  const close = () => {
    setMode("idle");
    setWalking(false);
    sessionStorage.setItem(DISMISSED_KEY, "1");
  };

  // Escape ends the tour or dismisses the invite.
  useEffect(() => {
    if (mode === "idle") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMode("idle");
      setWalking(false);
      sessionStorage.setItem(DISMISSED_KEY, "1");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const go = (i: number) => {
    setStep(i);
    setWalking(true);
    scrollToHash(`#${STEPS[i].id}`);
    window.clearTimeout(walkTimer.current);
    walkTimer.current = window.setTimeout(() => setWalking(false), 1200);
  };

  const start = () => {
    setMode("tour");
    go(0);
  };

  const last = step === STEPS.length - 1;

  return (
    <div className="fixed right-4 bottom-4 z-[39] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {mode !== "idle" && (
        <div
          role="status"
          aria-live="polite"
          className="relative w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-rule bg-surface p-4 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.35)]"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close guide"
            className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full text-ink-2 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>

          {mode === "invite" ? (
            <>
              <p className="pr-6 text-[15px] leading-snug font-medium">
                Hi, I&apos;m Pixel! Want a 30-second tour of Pranav&apos;s work?
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={start}
                  className={`${btn} bg-brand text-on-brand hover:opacity-90`}
                >
                  Start tour
                </button>
                <button
                  type="button"
                  onClick={close}
                  className={`${btn} text-ink-2 hover:text-ink`}
                >
                  Not now
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-ink-2 tabular-nums">
                {step + 1} / {STEPS.length}
              </p>
              <p className="mt-1 pr-6 text-[15px] leading-snug font-medium">
                {STEPS[step].text}
              </p>
              <div className="mt-4 flex items-center gap-2">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => go(step - 1)}
                    className={`${btn} border border-rule hover:border-ink`}
                  >
                    Back
                  </button>
                )}
                {last ? (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      openContact();
                    }}
                    className={`${btn} bg-brand text-on-brand hover:opacity-90`}
                  >
                    Say hi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => go(step + 1)}
                    className={`${btn} bg-ink text-canvas hover:opacity-90`}
                  >
                    Next
                  </button>
                )}
              </div>
            </>
          )}
          {/* bubble tail */}
          <span
            aria-hidden
            className="absolute right-8 -bottom-1.5 h-3 w-3 rotate-45 border-r border-b border-rule bg-surface"
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => (mode === "tour" ? close() : start())}
        aria-label={
          mode === "tour"
            ? "Pixel, Pranav's guide. End the tour"
            : "Pixel, Pranav's guide. Start a walking tour"
        }
        className="mr-2 rounded-2xl p-1 transition-transform duration-300 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Pixel walking={walking} className="h-20 w-14" />
      </button>
    </div>
  );
}
