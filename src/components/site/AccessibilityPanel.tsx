import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import {
  Accessibility,
  ArrowRight,
  Check,
  Contrast,
  Eye,
  EyeOff,
  Keyboard,
  Link2,
  Minus,
  MousePointer2,
  Pause,
  Plus,
  RotateCcw,
  Rows3,
  SquareDashedMousePointer,
  Type,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  A11Y_PROFILES,
  TEXT_SIZES,
  applyA11y,
  defaultA11y,
  isA11yActive,
  readA11y,
  saveA11y,
  type A11ySettings,
  type A11yToggle,
} from "@/lib/a11y";
import { cn } from "@/lib/utils";

const TOGGLES: Record<
  "text" | "color" | "navigation",
  { key: A11yToggle; label: string; hint: string; icon: LucideIcon }[]
> = {
  text: [
    { key: "readableFont", label: "Readable font", hint: "Atkinson Hyperlegible", icon: Type },
    { key: "spacing", label: "Text spacing", hint: "Roomier lines & letters", icon: Rows3 },
  ],
  color: [
    { key: "contrast", label: "High contrast", hint: "Stronger text & edges", icon: Contrast },
    { key: "grayscale", label: "Grayscale", hint: "Remove color", icon: Eye },
    { key: "highlightLinks", label: "Highlight links", hint: "Underline every link", icon: Link2 },
    { key: "hideImages", label: "Hide images", hint: "Text-only reading", icon: EyeOff },
  ],
  navigation: [
    { key: "stopMotion", label: "Stop animations", hint: "Pause all motion", icon: Pause },
    { key: "bigCursor", label: "Large cursor", hint: "Easier to track", icon: MousePointer2 },
    { key: "focusRing", label: "Focus outline", hint: "For keyboard users", icon: Keyboard },
    {
      key: "readingGuide",
      label: "Reading guide",
      hint: "A line that follows you",
      icon: SquareDashedMousePointer,
    },
  ],
};

/** Shared state for every trigger on the page (top bar, footer link). */
function useA11ySettings() {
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

const profileOn = (settings: A11ySettings, profile: (typeof A11Y_PROFILES)[number]) =>
  (Object.entries(profile.settings) as [keyof A11ySettings, unknown][]).every(
    ([key, value]) => settings[key] === value,
  );

/**
 * "Accessibility" button + panel. Lets any visitor enlarge text, raise contrast,
 * switch to a readable typeface, stop motion and more — saved on their device.
 * Opens with Alt + A from anywhere on the site.
 */
export function AccessibilityPanel() {
  const [open, setOpen] = useState(false);
  const [settings, update] = useA11ySettings();
  const active = isA11yActive(settings);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback((value: boolean) => {
    if (value) returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(value);
  }, []);

  useEffect(() => {
    const openPanel = () => show(true);
    window.addEventListener("ras-a11y-open", openPanel);
    return () => window.removeEventListener("ras-a11y-open", openPanel);
  }, [show]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && !event.metaKey && !event.ctrlKey && event.code === "KeyA") {
        event.preventDefault();
        setOpen((value) => {
          if (!value) returnFocus.current = document.activeElement as HTMLElement | null;
          return !value;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const set = (patch: Partial<A11ySettings>) => update({ ...settings, ...patch });
  const size = TEXT_SIZES[settings.textSize] ?? 100;

  const toggleProfile = (profile: (typeof A11Y_PROFILES)[number]) => {
    if (profileOn(settings, profile)) {
      const cleared = Object.fromEntries(
        Object.keys(profile.settings).map((key) => [key, defaultA11y[key as keyof A11ySettings]]),
      );
      set(cleared);
    } else set(profile.settings);
  };

  return (
    <Dialog.Root open={open} onOpenChange={show}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-navy-deep/55 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
        <Dialog.Content
          className="a11y-panel fixed inset-y-0 right-0 z-[91] flex w-full max-w-[27rem] flex-col bg-background shadow-[-24px_0_60px_-20px_rgb(9_15_32/0.45)] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:duration-300"
          aria-describedby="a11y-desc"
          onCloseAutoFocus={(event) => {
            // Return focus to whichever button (or element) opened the panel.
            event.preventDefault();
            returnFocus.current?.focus();
          }}
        >
          {/* Header */}
          <div className="surface-dark relative isolate overflow-hidden bg-navy-deep px-6 pb-6 pt-6">
            <div className="diagonal-lines absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-navy-deep">
                  <Accessibility className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="font-display text-2xl font-semibold uppercase leading-none tracking-[0.04em] text-on-dark">
                    Accessibility
                  </Dialog.Title>
                  <Dialog.Description
                    id="a11y-desc"
                    className="mt-1.5 text-sm leading-snug text-on-dark-muted"
                  >
                    Tailor this website to how you see, read and move.
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                className="grid size-10 shrink-0 place-items-center rounded-full border border-on-dark/20 text-on-dark transition-colors hover:bg-on-dark hover:text-navy-deep"
                aria-label="Close accessibility options"
              >
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8 pt-6">
            <Group title="Quick profiles" hint="One tap turns on a set of options.">
              <ul className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card">
                {A11Y_PROFILES.map((profile) => {
                  const on = profileOn(settings, profile);
                  return (
                    <li key={profile.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleProfile(profile)}
                        className={cn(
                          "flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors",
                          on ? "bg-brand/[0.07]" : "hover:bg-mist-soft/50",
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[1.02rem] font-semibold uppercase leading-tight tracking-[0.03em] text-brand-ink">
                            {profile.label}
                          </span>
                          <span className="mt-0.5 block text-[0.85rem] leading-snug text-muted-foreground">
                            {profile.description}
                          </span>
                        </span>
                        <Switch on={on} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Group>

            <Group title="Text">
              <div className="rounded-sm border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[0.95rem] font-semibold uppercase tracking-[0.06em] text-brand-ink">
                    Text size
                  </span>
                  <span className="font-display text-sm font-semibold tabular-nums text-brand">
                    {size}%
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <StepButton
                    label="Decrease text size"
                    disabled={settings.textSize === 0}
                    onClick={() => set({ textSize: Math.max(0, settings.textSize - 1) })}
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </StepButton>
                  <span className="sr-only" aria-live="polite">
                    Text size {size} percent
                  </span>
                  <div className="flex flex-1 items-end justify-between gap-1.5" aria-hidden="true">
                    {TEXT_SIZES.map((step, index) => (
                      <button
                        key={step}
                        type="button"
                        tabIndex={-1}
                        onClick={() => set({ textSize: index })}
                        className="group/step flex flex-1 flex-col items-center gap-1.5"
                      >
                        <span
                          className={cn(
                            "font-display font-semibold leading-none transition-colors",
                            index <= settings.textSize ? "text-brand" : "text-muted-foreground/50",
                          )}
                          style={{ fontSize: `${0.75 + index * 0.16}rem` }}
                        >
                          A
                        </span>
                        <span
                          className={cn(
                            "h-1 w-full rounded-full transition-colors",
                            index <= settings.textSize ? "bg-brand" : "bg-border",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                  <StepButton
                    label="Increase text size"
                    disabled={settings.textSize === TEXT_SIZES.length - 1}
                    onClick={() =>
                      set({ textSize: Math.min(TEXT_SIZES.length - 1, settings.textSize + 1) })
                    }
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </StepButton>
                </div>
              </div>
              <Tiles items={TOGGLES.text} settings={settings} set={set} />
            </Group>

            <Group title="Color & contrast">
              <Tiles items={TOGGLES.color} settings={settings} set={set} />
            </Group>

            <Group title="Navigation & motion">
              <Tiles items={TOGGLES.navigation} settings={settings} set={set} />
            </Group>

            <div className="mt-8 rounded-sm border border-border bg-mist-soft/40 p-4 text-[0.88rem] leading-relaxed text-muted-foreground">
              <p>
                <span className="font-semibold text-brand-ink">Tip:</span> press{" "}
                <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-sans text-xs text-brand-ink">
                  Alt
                </kbd>{" "}
                +{" "}
                <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-sans text-xs text-brand-ink">
                  A
                </kbd>{" "}
                to open this panel from any page. Your choices are saved on this device.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
            <button
              type="button"
              onClick={() => update(defaultA11y)}
              disabled={!active}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-4 font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-40"
            >
              <RotateCcw className="size-4" aria-hidden="true" /> Reset all
            </button>
            <Dialog.Close asChild>
              <Link
                to="/accessibility"
                className="group inline-flex items-center gap-1.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand"
              >
                Our statement
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>

      {settings.readingGuide ? <ReadingGuide /> : null}
    </Dialog.Root>
  );
}

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7 first:mt-0">
      <h3 className="flex items-baseline justify-between gap-3 font-display text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
        {title}
        {hint ? (
          <span className="font-sans text-[0.72rem] font-normal normal-case tracking-normal">
            {hint}
          </span>
        ) : null}
      </h3>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Tiles({
  items,
  settings,
  set,
}: {
  items: (typeof TOGGLES)["text"];
  settings: A11ySettings;
  set: (patch: Partial<A11ySettings>) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {items.map(({ key, label, hint, icon: Icon }) => {
        const on = settings[key];
        return (
          <li key={key}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => set({ [key]: !on })}
              className={cn(
                "relative flex h-full w-full flex-col items-start gap-3 rounded-sm border p-4 text-left transition-[border-color,background-color,box-shadow]",
                on
                  ? "border-brand bg-brand/[0.07] shadow-[inset_0_0_0_1px_var(--color-brand)]"
                  : "border-border bg-card hover:border-brand/50",
              )}
            >
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-full transition-colors",
                  on ? "bg-brand text-white" : "bg-mist-soft text-brand",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-[0.98rem] font-semibold uppercase leading-tight tracking-[0.03em] text-brand-ink">
                  {label}
                </span>
                <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted-foreground">
                  {hint}
                </span>
              </span>
              {on ? (
                <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-brand text-white">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Switch({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
        on ? "bg-brand" : "bg-input",
      )}
      aria-hidden="true"
    >
      <span
        className={cn(
          "inline-block size-5 rounded-full bg-white shadow transition-transform",
          on ? "translate-x-[1.375rem]" : "translate-x-0.5",
        )}
      />
    </span>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-brand-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-35"
    >
      {children}
    </button>
  );
}

/** A soft horizontal band that follows the pointer to keep the reader's place. */
function ReadingGuide() {
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const move = (event: PointerEvent) => setY(event.clientY);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  if (y === null || typeof document === "undefined") return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[85]" aria-hidden="true">
      <div
        className="absolute inset-x-0 top-0 bg-navy-deep/45"
        style={{ height: Math.max(y - 44, 0) }}
      />
      <div
        className="absolute inset-x-0 border-y-2 border-safety-red/80"
        style={{ top: y - 44, height: 88 }}
      />
      <div className="absolute inset-x-0 bottom-0 bg-navy-deep/45" style={{ top: y + 44 }} />
    </div>,
    document.body,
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
      className={cn("relative inline-flex items-center justify-center gap-2", className)}
    >
      <Accessibility className="size-[1.3rem] shrink-0" strokeWidth={2} aria-hidden="true" />
      {label ? <span>Accessibility</span> : null}
      {active ? (
        <span
          className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-card bg-safety-red"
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
