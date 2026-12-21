/**
 * Visitor accessibility preferences (the "Accessibility" panel in the top bar).
 *
 * Preferences are stored in this browser only (localStorage) and applied as
 * data attributes on <html>, which the stylesheet reads — see the
 * "Accessibility preferences" section of styles.css. A tiny inline script
 * (A11Y_BOOT_SCRIPT) applies them before first paint so pages never flash.
 */

export const A11Y_STORAGE_KEY = "ras-a11y";

/** Text size steps, as a percentage of the default. */
export const TEXT_SIZES = [100, 112, 125, 140, 160] as const;

export type A11ySettings = {
  /** Index into TEXT_SIZES. */
  textSize: number;
  readableFont: boolean;
  spacing: boolean;
  contrast: boolean;
  grayscale: boolean;
  highlightLinks: boolean;
  stopMotion: boolean;
  bigCursor: boolean;
  focusRing: boolean;
  readingGuide: boolean;
  hideImages: boolean;
};

export const defaultA11y: A11ySettings = {
  textSize: 0,
  readableFont: false,
  spacing: false,
  contrast: false,
  grayscale: false,
  highlightLinks: false,
  stopMotion: false,
  bigCursor: false,
  focusRing: false,
  readingGuide: false,
  hideImages: false,
};

export type A11yToggle = Exclude<keyof A11ySettings, "textSize">;

/** One-tap presets. Each turns on a set of options; turning it off clears them. */
export const A11Y_PROFILES: {
  id: string;
  label: string;
  description: string;
  settings: Partial<A11ySettings>;
}[] = [
  {
    id: "low-vision",
    label: "Low vision",
    description: "Larger text, high contrast and a clearer typeface.",
    settings: { textSize: 2, contrast: true, readableFont: true, bigCursor: true },
  },
  {
    id: "dyslexia",
    label: "Dyslexia friendly",
    description: "A readable typeface, roomier spacing and a reading guide.",
    settings: { readableFont: true, spacing: true, readingGuide: true },
  },
  {
    id: "motion",
    label: "Motion & seizure safe",
    description: "Stops animation, video-like motion and flashing effects.",
    settings: { stopMotion: true },
  },
  {
    id: "focus",
    label: "Focus & ADHD",
    description: "Calms motion and guides the eye line by line.",
    settings: { stopMotion: true, readingGuide: true, highlightLinks: true },
  },
  {
    id: "keyboard",
    label: "Keyboard & switch",
    description: "Strong focus outlines and clearly marked links.",
    settings: { focusRing: true, highlightLinks: true },
  },
];

export function readA11y(): A11ySettings {
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return defaultA11y;
    const parsed = JSON.parse(raw) as Partial<A11ySettings>;
    return { ...defaultA11y, ...parsed };
  } catch {
    return defaultA11y;
  }
}

export function saveA11y(settings: A11ySettings) {
  try {
    window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* private mode — preferences last for this page view only */
  }
}

const ATTRS: Record<A11yToggle, string> = {
  readableFont: "data-a11y-font",
  spacing: "data-a11y-spacing",
  contrast: "data-a11y-contrast",
  grayscale: "data-a11y-gray",
  highlightLinks: "data-a11y-links",
  stopMotion: "data-a11y-still",
  bigCursor: "data-a11y-cursor",
  focusRing: "data-a11y-focus",
  readingGuide: "data-a11y-guide",
  hideImages: "data-a11y-noimg",
};

export function applyA11y(settings: A11ySettings) {
  const root = document.documentElement;
  const size = TEXT_SIZES[settings.textSize] ?? 100;
  if (size === 100) {
    root.style.removeProperty("font-size");
    root.removeAttribute("data-a11y-size");
  } else {
    root.style.fontSize = `${size}%`;
    root.setAttribute("data-a11y-size", String(size));
  }
  for (const [key, attr] of Object.entries(ATTRS) as [A11yToggle, string][]) {
    if (settings[key]) root.setAttribute(attr, "");
    else root.removeAttribute(attr);
  }
  if (settings.readableFont && !document.getElementById("a11y-font")) {
    const link = document.createElement("link");
    link.id = "a11y-font";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap";
    document.head.append(link);
  }
}

export const isA11yActive = (settings: A11ySettings) =>
  (Object.keys(defaultA11y) as (keyof A11ySettings)[]).some(
    (key) => settings[key] !== defaultA11y[key],
  );

/** Runs in <head> before the page paints. Kept dependency-free and tiny. */
export const A11Y_BOOT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  A11Y_STORAGE_KEY,
)})||"null");if(!s)return;var r=document.documentElement,z=${JSON.stringify(
  TEXT_SIZES,
)}[s.textSize|0];if(z&&z!==100){r.style.fontSize=z+"%";r.setAttribute("data-a11y-size",z)}var m=${JSON.stringify(
  ATTRS,
)};for(var k in m)if(s[k])r.setAttribute(m[k],"");if(s.readableFont){var l=document.createElement("link");l.id="a11y-font";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap";document.head.appendChild(l)}}catch(e){}})();`;
