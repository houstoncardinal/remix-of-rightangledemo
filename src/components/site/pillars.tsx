import { ChessKnight, Hammer, HardHat, Leaf, Plus, Shield, UsersRound, Wrench } from "lucide-react";
import type { ReactNode } from "react";

import type { DivisionPath } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * The six RAS pillars shown on the homepage and in the header's Divisions menu.
 * Each maps to the division page that delivers it.
 */
export type Pillar = {
  title: string;
  lines: [string, string];
  division: string;
  path: DivisionPath;
  icon: (props: { className?: string }) => ReactNode;
};

const two = {
  strokeWidth: 1.6,
  fill: "var(--mist-soft)",
  "aria-hidden": true,
} as const;

function SafetyIcon({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-grid place-items-center", className)}>
      <Shield className="size-full text-brand" {...two} />
      <Plus className="absolute size-[46%] text-safety-red" strokeWidth={3.2} aria-hidden />
    </span>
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

export const pillars: Pillar[] = [
  {
    title: "Safety",
    lines: ["Protecting people.", "Protecting operations."],
    division: "Safety & Rescue",
    path: "/divisions/safety-rescue",
    icon: SafetyIcon,
  },
  {
    title: "Services",
    lines: ["Building. Maintaining.", "Executing."],
    division: "Facility Maintenance & Construction",
    path: "/divisions/facility-maintenance-and-construction",
    icon: ToolsIcon,
  },
  {
    title: "Specialty",
    lines: ["When ordinary", "construction isn’t enough."],
    division: "Fabrication, Welding & Erection",
    path: "/divisions/fabrication-welding-and-erection",
    icon: ({ className }) => <HardHat className={cn("text-brand", className)} {...two} />,
  },
  {
    title: "Strategic",
    lines: ["Planning for continuity.", "Designing for resilience."],
    division: "Water Infrastructure",
    path: "/divisions/water-infrastructure",
    icon: ({ className }) => <ChessKnight className={cn("text-brand", className)} {...two} />,
  },
  {
    title: "Support",
    lines: ["Specialized people.", "Deployed where they’re needed."],
    division: "Amusement Park & Novel Venue Services",
    path: "/divisions/amusement-park-novel-venue-services",
    icon: ({ className }) => <UsersRound className={cn("text-brand", className)} {...two} />,
  },
  {
    title: "Sustainables",
    lines: ["Critical resources.", "Resilient infrastructure."],
    division: "Environmental Services",
    path: "/divisions/environmental-services",
    icon: ({ className }) => <Leaf className={cn("text-brand", className)} {...two} />,
  },
];
