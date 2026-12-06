"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import {
  isAudioUnlocked,
  isMuted,
  lockedHintCount,
  setMuted,
  subscribeAudio,
} from "@/lib/sfx";

/**
 * Small mute switch for Webby's sound effects. Only shown where hover exists. Before the visitor's
 * first click the browser keeps audio locked, so a blocked thwip pops a short "click to enable" tip.
 */
export function SoundToggle() {
  const [muted, setState] = useState(isMuted);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    let timer = 0;
    let seen = lockedHintCount();
    const off = subscribeAudio(() => {
      if (isAudioUnlocked()) {
        setShowTip(false);
        return;
      }
      if (lockedHintCount() !== seen) {
        seen = lockedHintCount();
        setShowTip(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setShowTip(false), 6000);
      }
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="fixed right-[150px] bottom-4 z-[39] hidden [@media(hover:hover)]:block">
      {showTip && (
        <span
          role="status"
          className="fox-bubble absolute right-0 bottom-full mb-2 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium whitespace-nowrap text-ink shadow-lg"
        >
          Click anywhere to enable sound
        </span>
      )}
      <button
        type="button"
        aria-pressed={muted}
        aria-label={muted ? "Unmute Webby sound" : "Mute Webby sound"}
        onClick={() => {
          setMuted(!muted);
          setState(!muted);
        }}
        className={`grid h-8 w-8 place-items-center rounded-full border border-rule bg-surface text-ink-2 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
          showTip ? "animate-pulse opacity-100" : "opacity-60"
        }`}
      >
        {muted ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
