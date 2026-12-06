"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { isMuted, setMuted } from "@/lib/sfx";

/** Small mute switch for Webby's sound effects. Only shown where hover exists. */
export function SoundToggle() {
  const [muted, setState] = useState(isMuted);
  return (
    <button
      type="button"
      aria-pressed={muted}
      aria-label={muted ? "Unmute Webby sound" : "Mute Webby sound"}
      onClick={() => {
        setMuted(!muted);
        setState(!muted);
      }}
      className="fixed right-[150px] bottom-4 z-[39] hidden h-8 w-8 place-items-center rounded-full border border-rule bg-surface text-ink-2 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [@media(hover:hover)]:grid"
    >
      {muted ? (
        <VolumeX className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </button>
  );
}
