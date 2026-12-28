"use client";

import { useEffect, useRef, useState } from "react";

type ToggleRowProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
};

function ToggleRow({ id, label, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <label
        htmlFor={id}
        className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${
          checked
            ? "border-ink bg-ink"
            : "border-stone-300 bg-stone-200"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-paper shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function AccessibilityManager() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [altTextMode, setAltTextMode] = useState(false);
  const [readableMode, setReadableMode] = useState(false);
  const [textSizeLevel, setTextSizeLevel] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Hydrate saved preferences from localStorage
  useEffect(() => {
    setHighContrast(localStorage.getItem("aionion_high_contrast") === "true");
    setReduceMotion(localStorage.getItem("aionion_reduce_motion") === "true");
    setAudioEnabled(localStorage.getItem("aionion_tts") === "true");
    setAltTextMode(localStorage.getItem("aionion_alt_text") === "true");
    setReadableMode(localStorage.getItem("aionion_readable") === "true");
    setTextSizeLevel(parseInt(localStorage.getItem("aionion_text_size") || "0", 10) || 0);
    setMounted(true);
  }, []);

  // Apply settings to documentElement
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_text_size", String(textSizeLevel));
    document.documentElement.style.fontSize = `${100 + textSizeLevel * 8}%`;
  }, [mounted, textSizeLevel]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_high_contrast", String(highContrast));
    document.documentElement.classList.toggle("high-contrast", highContrast);
  }, [mounted, highContrast]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_reduce_motion", String(reduceMotion));
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [mounted, reduceMotion]);

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const cleaned = text.trim();
    if (!cleaned) return;
    const synth = window.speechSynthesis;
    try {
      synth.cancel();
      synth.resume();
      const utterance = new SpeechSynthesisUtterance(cleaned);
      const voices = synth.getVoices();
      const femaleVoice = voices.find((v) =>
        /female|zira|heera|neerja|aria|jenny|samantha|victoria|karen|tessa|moira|veena|lekha|priya|google uk english female/i.test(
          v.name,
        ),
      );
      if (femaleVoice) utterance.voice = femaleVoice;
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;
      synth.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_tts", String(audioEnabled));
    if (!audioEnabled) {
      window.speechSynthesis?.cancel();
      return;
    }

    const onMouseUp = () => {
      const selected = window.getSelection()?.toString().trim();
      if (selected) {
        speakText(selected);
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.closest('[role="dialog"]') ||
        target.closest('[aria-label="Universal Accessibility Settings"]')
      ) {
        return;
      }

      // If user selected specific text, only read that selection (handled by mouseup)
      const selected = window.getSelection()?.toString().trim();
      if (selected) {
        return;
      }

      // Otherwise read only the direct text of the clicked element
      const directText = Array.from(target.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent?.trim() || "")
        .join(" ")
        .trim();

      if (directText.length > 0 && directText.length < 300) {
        speakText(directText);
      }
    };

    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("click", onClick);
    };
  }, [mounted, audioEnabled]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_alt_text", String(altTextMode));
    document.documentElement.classList.toggle("alt-text-mode", altTextMode);
  }, [mounted, altTextMode]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aionion_readable", String(readableMode));
    document.documentElement.classList.toggle("readable-mode", readableMode);
  }, [mounted, readableMode]);

  // Close on Escape / outside click
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const resetAll = () => {
    setHighContrast(false);
    setReduceMotion(false);
    setAudioEnabled(false);
    setAltTextMode(false);
    setReadableMode(false);
    setTextSizeLevel(0);
    document.documentElement.classList.remove(
      "high-contrast",
      "reduce-motion",
      "alt-text-mode",
      "readable-mode",
    );
    document.documentElement.style.fontSize = "100%";
    window.speechSynthesis?.cancel();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Universal Accessibility Settings"
        aria-haspopup="true"
        aria-expanded={open}
        title="Accessibility"
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${
          open
            ? "border-ink bg-ink text-gold-soft"
            : "border-line-strong bg-paper-2/80 text-ink hover:border-gold hover:bg-paper-2"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="2" />
          <path d="M5 9h14" />
          <path d="M12 9v5" />
          <path d="m9 20 3-6 3 6" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Accessibility Panel"
          className="fixed inset-x-4 top-[5.25rem] z-[100] overflow-hidden rounded-2xl border border-stone-200 bg-paper shadow-[0_18px_40px_-14px_rgba(20,34,59,0.22)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-64"
        >
          <div className="flex items-center justify-between border-b border-stone-200/90 bg-paper-2 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
              Accessibility
            </span>
            <div className="flex items-center gap-0.5 rounded-md border border-stone-200 bg-paper p-0.5">
              <button
                type="button"
                aria-label="Decrease text size"
                onClick={() => setTextSizeLevel((prev) => Math.max(prev - 1, -3))}
                className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  textSizeLevel < 0 ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-2"
                }`}
              >
                A-
              </button>
              <button
                type="button"
                aria-label="Reset text size"
                onClick={() => setTextSizeLevel(0)}
                className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  textSizeLevel === 0 ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-2"
                }`}
              >
                A
              </button>
              <button
                type="button"
                aria-label="Increase text size"
                onClick={() => setTextSizeLevel((prev) => Math.min(prev + 1, 3))}
                className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  textSizeLevel > 0 ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-2"
                }`}
              >
                A+
              </button>
            </div>
          </div>

          <div className="space-y-1 px-4 py-3">
            <ToggleRow
              id="a11y-contrast"
              label="Contrast"
              checked={highContrast}
              onChange={setHighContrast}
            />
            <ToggleRow
              id="a11y-reduce-motion"
              label="Reduce Motion"
              checked={reduceMotion}
              onChange={setReduceMotion}
            />
            <ToggleRow
              id="a11y-audio"
              label="Audio"
              checked={audioEnabled}
              onChange={(next) => {
                setAudioEnabled(next);
                if (next) {
                  const mainHeading = document.querySelector("main h1")?.textContent?.trim();
                  speakText(
                    mainHeading
                      ? `Audio mode enabled. ${mainHeading}`
                      : "Audio mode enabled. Click any text to hear it read aloud.",
                  );
                } else {
                  window.speechSynthesis?.cancel();
                }
              }}
            />
            <ToggleRow
              id="a11y-alt-text"
              label="Alt Text"
              checked={altTextMode}
              onChange={setAltTextMode}
            />
            <ToggleRow
              id="a11y-readable"
              label="Readable"
              checked={readableMode}
              onChange={setReadableMode}
            />
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-stone-200/90 bg-paper-2/60 px-4 py-2.5">
            <span className="text-[10px] italic text-muted">Settings apply globally.</span>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-md border border-stone-300 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-soft transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
