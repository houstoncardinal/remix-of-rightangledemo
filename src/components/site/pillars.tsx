import { ChessKnight, Hammer, HardHat, Leaf, Shield, UsersRound, Wrench } from "lucide-react";
import type { ReactNode } from "react";

import { divisions, type DivisionPath } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * The six RAS divisions as landing-page pillars: title, two-line tagline and
 * the landing-page icon. Copy comes from the division data.
 */
export type Pillar = {
  title: string;
  lines: [string, string];
  overview: string;
  path: DivisionPath;
  icon: (props: { className?: string }) => ReactNode;
};
const two = {
  strokeWidth: 1.6,
  fill: "var(--mist-soft)",
  "aria-hidden": true,
} as const;

/** Shield with a bold, solid red cross — the Safety division mark. */
function SafetyIcon({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-grid place-items-center", className)}>
      <Shield className="size-full text-brand" {...two} />
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 size-full text-safety-red"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="10.35" y="7.6" width="3.3" height="9.8" rx="0.55" />
        <rect x="7.1" y="10.85" width="9.8" height="3.3" rx="0.55" />
      </svg>
    </span>
  );
}

/** Green leaf — the Sustainables division mark. */
function LeafIcon({ className }: { className?: string }) {
  return (
    <Leaf
      className={cn("text-leaf", className)}
      strokeWidth={1.6}
      fill="var(--leaf-soft)"
      aria-hidden
    />
  );
}

function ToolsIcon({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block", className)}>
      <Hammer className="absolute inset-0 size-full -scale-x-100 text-brand" {...two} />
      <Wrench className="absolute inset-0 size-full text-brand" strokeWidth={1.6} aria-hidden />
    </span>
  );
}

export const pillarIcons: Record<string, Pillar["icon"]> = {
  safety: SafetyIcon,
  services: ToolsIcon,
  specialty: ({ className }) => <HardHat className={cn("text-brand", className)} {...two} />,
  strategic: ({ className }) => <ChessKnight className={cn("text-brand", className)} {...two} />,
  support: ({ className }) => <UsersRound className={cn("text-brand", className)} {...two} />,
  sustainables: LeafIcon,
};

export const pillars: Pillar[] = divisions.map((division) => ({
  title: division.title,
  lines: division.lines,
  overview: division.overview,
  path: division.path,
  icon: pillarIcons[division.slug] ?? SafetyIcon,
}));
