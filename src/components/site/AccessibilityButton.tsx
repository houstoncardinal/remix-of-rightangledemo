/**
 * The accessibility trigger: the universal access symbol, the header button
 * and a helper to open the panel from anywhere. Kept apart from the panel
 * itself so every page can show the button without loading the full panel
 * (the panel loads once the page is idle, or the moment it's asked for).
 */
import { useCallback, useEffect, useState } from "react";

import {
  applyA11y,
  defaultA11y,
  isA11yActive,
  readA11y,
  saveA11y,
  type A11ySettings,
} from "@/lib/a11y";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------- State -- */

/** Shared state for every trigger on the page (header, footer link…). */
export function useA11ySettings() {
  const [settings, setSettings] = useState<A11ySettings>(defaultA11y);

  useEffect(() => {
    setSettings(readA11y());
    const sync = (event: Event) => setSettings((event as CustomEvent<A11ySettings>).detail);
    window.addEventListener("ras-a11y", sync);
    return () => window.removeEventListener("ras-a11y", sync);
  }, []);

  const update = useCallback((next: A11ySettings) => {
    applyA11y(next);
    saveA11y(next);
    window.dispatchEvent(new CustomEvent("ras-a11y", { detail: next }));
  }, []);

  return [settings, update] as const;
}

/* ----------------------------------------------------------- Trigger -- */

/**
 * The International Symbol of Access (a wheelchair user), the most widely
 * recognized mark for accessibility options.
 */
export function AccessSymbol({ className }: { className?: string }) {
  // The universal access figure (a person with open arms in a circle) — the
  // widely recognized mark for digital accessibility options.
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.6" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="7.15" r="1.6" fill="currentColor" />
      <path
        d="M7.1 10.05c1.65.55 3.25.82 4.9.82s3.25-.27 4.9-.82M12 10.9v3.25m0 0-2.35 4.3M12 14.15l2.35 4.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Button that opens the accessibility panel. Several can exist (header,
 * mobile bar, statement page); the panel itself is rendered once in Header.
 */
export function AccessibilityButton({
  className,
  label = false,
}: {
  className?: string;
  /** Show the word "Accessibility" beside the icon. */
  label?: boolean;
}) {
  const [settings] = useA11ySettings();
  const active = isA11yActive(settings);
  return (
    <button
      type="button"
      onClick={openAccessibilityPanel}
      aria-label={active ? "Accessibility options (adjustments on)" : "Accessibility options"}
      title="Accessibility options (Alt + A)"
      className={cn("group relative inline-flex items-center justify-center gap-2", className)}
    >
      <AccessSymbol className="size-[1.45rem] shrink-0 transition-transform duration-200 group-hover:scale-110" />
      {label ? <span>Accessibility</span> : null}
      {active ? (
        <span
          className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-white bg-safety-red"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}

/** Opens the accessibility panel from anywhere (e.g. a footer link). */
export function openAccessibilityPanel() {
  window.dispatchEvent(new Event("ras-a11y-open"));
}
