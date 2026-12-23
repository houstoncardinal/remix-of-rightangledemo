/** How each kind of edit looks (icon + colour), and the picker reviewers use. */
import {
  CircleHelp,
  MinusCircle,
  PencilLine,
  SquarePlus,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import { FEEDBACK_KINDS, type FeedbackKind } from "@/data/site-review";
import { cn } from "@/lib/utils";

export const KIND_STYLE: Record<
  FeedbackKind,
  { icon: LucideIcon; pill: string; active: string; dot: string }
> = {
  change: {
    icon: PencilLine,
    pill: "bg-mist-soft text-brand ring-mist",
    active: "border-brand bg-brand text-white",
    dot: "bg-brand",
  },
  fact: {
    icon: TriangleAlert,
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    active: "border-amber-500 bg-amber-500 text-white",
    dot: "bg-amber-500",
  },
  remove: {
    icon: MinusCircle,
    pill: "bg-rose-50 text-rose-700 ring-rose-200",
    active: "border-safety-red bg-safety-red text-white",
    dot: "bg-safety-red",
  },
  add: {
    icon: SquarePlus,
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    active: "border-emerald-600 bg-emerald-600 text-white",
    dot: "bg-emerald-500",
  },
  question: {
    icon: CircleHelp,
    pill: "bg-sky-50 text-sky-700 ring-sky-200",
    active: "border-sky-600 bg-sky-600 text-white",
    dot: "bg-sky-500",
  },
};

export function KindPill({ kind, className }: { kind: FeedbackKind; className?: string }) {
  const style = KIND_STYLE[kind];
  const label = FEEDBACK_KINDS.find((item) => item.id === kind)?.label ?? kind;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.72rem] font-semibold ring-1 ring-inset",
        style.pill,
        className,
      )}
    >
      <style.icon className="size-3" strokeWidth={2.4} />
      {label}
    </span>
  );
}

/** The row of "what kind of edit" choices at the top of every composer. */
export function KindPicker({
  value,
  onChange,
  kinds = FEEDBACK_KINDS.map((kind) => kind.id),
}: {
  value: FeedbackKind;
  onChange: (kind: FeedbackKind) => void;
  kinds?: FeedbackKind[];
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Kind of edit">
      {FEEDBACK_KINDS.filter((kind) => kinds.includes(kind.id)).map((kind) => {
        const style = KIND_STYLE[kind.id];
        const on = value === kind.id;
        return (
          <button
            key={kind.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(kind.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors",
              on ? style.active : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
            )}
          >
            <style.icon className="size-3.5" strokeWidth={2.2} />
            {kind.label}
          </button>
        );
      })}
    </div>
  );
}
