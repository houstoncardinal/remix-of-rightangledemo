/**
 * Add or edit one credential, kept simple: the details people actually change
 * (name, number, dates, whether it shows on the website) up front, and the
 * rarely needed settings under "More options". Saving updates the website
 * right away and confirms it by reading the record back like a visitor would.
 */
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileUp,
  ImageUp,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  CATEGORIES,
  ICONS,
  PLACEMENTS,
  defaultPlacements,
  formatDate,
  slugify,
  validate,
  type AdminCredential,
  type Category,
  type CredentialInput,
} from "@/lib/credentials/model";
import { getCredentialDocumentLink, uploadCredentialFile } from "@/lib/credentials/api";
import { cn } from "@/lib/utils";
import { CredentialIcon } from "@/components/site/credentials/parts";
import {
  NUMBER_LABEL,
  TYPE_LABELS,
  errorText,
  summarizeLive,
  type LiveStatus,
  type useCredentialActions,
} from "./credentials-data";
import { Button, Drawer, Field, inputClass } from "./kit";

const STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "District of Columbia",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
];

type Actions = ReturnType<typeof useCredentialActions>;

/** The icon each type gets unless someone picks another. */
const TYPE_ICON: Record<Category, string> = {
  contractor_license: "hard-hat",
  government_registration: "landmark",
  certification: "award",
  compliance: "shield-check",
  training: "shield-check",
  membership: "users",
  business_classification: "users",
  naics: "hash",
  coverage: "shield-check",
};

/** Which details make sense for each type. */
const SHOW: Record<
  Category,
  { state: boolean; issuer: boolean; classes: boolean; dates: boolean }
> = {
  contractor_license: { state: true, issuer: true, classes: true, dates: true },
  government_registration: { state: true, issuer: true, classes: false, dates: true },
  certification: { state: true, issuer: true, classes: false, dates: true },
  compliance: { state: false, issuer: true, classes: false, dates: true },
  training: { state: false, issuer: true, classes: false, dates: true },
  membership: { state: false, issuer: false, classes: false, dates: true },
  business_classification: { state: false, issuer: false, classes: false, dates: false },
  naics: { state: false, issuer: false, classes: false, dates: false },
  coverage: { state: false, issuer: false, classes: false, dates: true },
};

const MAX_HIGHLIGHTS = 6;

export function CredentialEditor({
  item,
  start,
  all,
  actions,
  onClose,
  onSaved,
  onRemove,
}: {
  item?: AdminCredential | undefined;
  start: CredentialInput;
  all: AdminCredential[];
  actions: Actions;
  onClose: () => void;
  onSaved: (live: LiveStatus, name: string) => void;
  onRemove: (item: AdminCredential) => void;
}) {
  const [form, setForm] = useState<CredentialInput>(start);
  const [classesText, setClassesText] = useState(start.classifications.join("\n"));
  const [slugEdited, setSlugEdited] = useState(Boolean(item));
  const [more, setMore] = useState(false);
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const isNew = !item;
  const show = SHOW[form.category];
  const dirty = useMemo(
    () =>
      JSON.stringify(form) !== JSON.stringify(start) ||
      classesText !== start.classifications.join("\n"),
    [form, start, classesText],
  );

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof CredentialInput>(key: K, value: CredentialInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const setPrivate = <K extends keyof CredentialInput["private"]>(
    key: K,
    value: CredentialInput["private"][K],
  ) => setForm((current) => ({ ...current, private: { ...current.private, [key]: value } }));

  const input: CredentialInput = {
    ...form,
    classifications: classesText
      .split(/\n|,(?![^()]*\))/)
      .map((value) => value.trim())
      .filter(Boolean),
  };
  const others = all.filter((other) => other.id !== item?.id && !other.deletedAt);
  const check = validate(input, others);
  const highlights = others.filter((other) => other.isFeatured).length;

  const changeType = (category: Category) =>
    setForm((current) => ({
      ...current,
      category,
      // Untouched defaults follow the type; anything someone chose stays.
      icon:
        !current.icon || current.icon === TYPE_ICON[current.category]
          ? TYPE_ICON[category]
          : current.icon,
      placements:
        JSON.stringify(current.placements) === JSON.stringify(defaultPlacements(current.category))
          ? defaultPlacements(category)
          : current.placements,
    }));

  const changeName = (name: string) =>
    setForm((current) => ({
      ...current,
      name,
      ...(slugEdited ? {} : { slug: slugify(name) }),
    }));

  const close = () => {
    if (dirty && !window.confirm("Close without saving your changes?")) return;
    onClose();
  };

  const save = async () => {
    setProblem("");
    if (check.errors.length) {
      setProblem(check.errors[0] ?? "Check the highlighted details.");
      return;
    }
    setSaving(true);
    try {
      const result = await actions.save.mutateAsync({
        ...(item ? { id: item.id, expectedUpdatedAt: item.updatedAt } : {}),
        input: {
          ...input,
          slug: input.slug || slugify(input.name),
          icon: input.icon || TYPE_ICON[input.category],
        },
      });
      onSaved(summarizeLive(result.live), input.name);
      onClose();
    } catch (cause) {
      setProblem(errorText(cause));
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    if (!item) return;
    if (
      !window.confirm(`Remove “${item.name}”? It disappears from the website. You can undo this.`)
    )
      return;
    onRemove(item);
    onClose();
  };

  const markChecked = () =>
    setForm((current) => ({
      ...current,
      private: {
        ...current.private,
        verificationStatus: "verified",
        lastVerifiedAt: new Date().toISOString(),
      },
    }));

  return (
    <Drawer
      label={isNew ? "Add credential" : `Edit ${item.name}`}
      title={isNew ? "Add a credential" : "Edit credential"}
      subtitle={isNew ? "It shows on the website as soon as you save." : item.name}
      onClose={close}
      width="max-w-2xl"
      footer={
        <>
          <div className="min-w-0 flex-1">
            {problem ? (
              <p className="flex items-start gap-2 text-[0.84rem] text-rose-700" role="alert">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {problem}
              </p>
            ) : item ? (
              <Button variant="ghost" onClick={remove} className="text-rose-700 hover:bg-rose-50">
                <Trash2 className="size-4" /> Remove
              </Button>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving || !form.name.trim()}>
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type" className="sm:col-span-2">
            <select
              className={inputClass}
              value={form.category}
              onChange={(event) => changeType(event.target.value as Category)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {TYPE_LABELS[category]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Name" className="sm:col-span-2" hint={nameHint(form.category)}>
            <input
              className={inputClass}
              value={form.name}
              autoFocus={isNew}
              maxLength={160}
              required
              onChange={(event) => changeName(event.target.value)}
            />
          </Field>

          {form.category !== "business_classification" ? (
            <Field label={NUMBER_LABEL[form.category]}>
              <input
                className={cn(inputClass, "font-mono")}
                value={form.number}
                maxLength={80}
                inputMode={form.category === "naics" ? "numeric" : "text"}
                onChange={(event) => set("number", event.target.value)}
              />
            </Field>
          ) : null}

          {show.state ? (
            <Field label="State" hint="Leave blank if it isn’t state-specific.">
              <select
                className={inputClass}
                value={form.state}
                onChange={(event) => set("state", event.target.value)}
              >
                <option value="">Not state-specific</option>
                {STATES.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </select>
            </Field>
          ) : null}

          {show.issuer ? (
            <Field label="Issued by" className={show.state ? "sm:col-span-2" : ""}>
              <input
                className={inputClass}
                value={form.issuer}
                maxLength={160}
                placeholder="e.g. Contractors State License Board (CSLB)"
                onChange={(event) => set("issuer", event.target.value)}
              />
            </Field>
          ) : null}

          {show.classes ? (
            <Field
              label="License classes"
              className="sm:col-span-2"
              hint="One per line, e.g. “A General Engineering”."
            >
              <textarea
                className={cn(inputClass, "min-h-32")}
                value={classesText}
                onChange={(event) => setClassesText(event.target.value)}
              />
            </Field>
          ) : null}

          {show.dates ? (
            <>
              <Field label="Issue date">
                <input
                  type="date"
                  className={inputClass}
                  value={form.issueDate ?? ""}
                  onChange={(event) => set("issueDate", event.target.value || null)}
                />
              </Field>
              <Field label="Expiration date" hint="Leave blank if it doesn’t expire.">
                <input
                  type="date"
                  className={inputClass}
                  value={form.expirationDate ?? ""}
                  onChange={(event) => set("expirationDate", event.target.value || null)}
                />
              </Field>
            </>
          ) : null}
        </div>

        <div className="space-y-2">
          <Switch
            label="Show on website"
            hint={form.isPublished ? "Visitors can see it." : "Hidden. Only you can see it here."}
            checked={form.isPublished}
            onChange={(value) => set("isPublished", value)}
          />
          {show.dates ? (
            <Switch
              label="Hide automatically after it expires"
              hint="Recommended. It comes back when you enter a new expiration date."
              checked={form.hideWhenExpired}
              onChange={(value) => set("hideWhenExpired", value)}
            />
          ) : null}
          <Switch
            label="Highlight at the top of the credentials section"
            hint={`Up to ${MAX_HIGHLIGHTS} highlights. ${highlights} of ${MAX_HIGHLIGHTS} used${
              form.isFeatured && !start.isFeatured ? " (plus this one)" : ""
            }.`}
            checked={form.isFeatured}
            onChange={(value) => set("isFeatured", value)}
          />
        </div>

        {/* Has someone checked it against the official record? */}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 ring-1 ring-inset",
            form.private.verificationStatus === "verified"
              ? "bg-emerald-50 ring-emerald-200"
              : "bg-amber-50 ring-amber-200",
          )}
        >
          <p className="text-[0.86rem]">
            {form.private.verificationStatus === "verified" ? (
              <span className="flex items-center gap-2 font-medium text-emerald-800">
                <BadgeCheck className="size-4" />
                Checked against the official record
                {form.private.lastVerifiedAt
                  ? ` on ${formatDate(form.private.lastVerifiedAt.slice(0, 10), "short")}`
                  : ""}
              </span>
            ) : (
              <span className="flex items-center gap-2 font-medium text-amber-900">
                <AlertTriangle className="size-4" /> Not checked against the official record yet
              </span>
            )}
          </p>
          <Button size="sm" variant="secondary" onClick={markChecked}>
            <BadgeCheck className="size-3.5" /> I checked it today
          </Button>
        </div>

        <Field label="Private notes" hint="Only visible here, never on the website.">
          <textarea
            className={cn(inputClass, "min-h-16")}
            value={form.private.internalNotes}
            maxLength={4000}
            onChange={(event) => setPrivate("internalNotes", event.target.value)}
          />
        </Field>

        {check.warnings.length ? (
          <ul className="space-y-1 rounded-xl bg-amber-50 px-4 py-3 text-[0.82rem] text-amber-900 ring-1 ring-inset ring-amber-200">
            {check.warnings.map((warning) => (
              <li key={warning} className="flex gap-2">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {warning}
              </li>
            ))}
          </ul>
        ) : null}

        {/* Rarely needed settings */}
        <div className="rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setMore((value) => !value)}
            aria-expanded={more}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[0.88rem] font-medium text-slate-800"
          >
            More options
            <span className="flex items-center gap-2 text-[0.78rem] font-normal text-slate-500">
              Short label, description, icon, logo, where it appears, certificate file
              <ChevronDown className={cn("size-4 transition-transform", more && "rotate-180")} />
            </span>
          </button>
          {more ? (
            <div className="space-y-4 border-t border-slate-200 px-4 py-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Short label" hint="Used on small cards, e.g. “California CSLB”.">
                  <input
                    className={inputClass}
                    value={form.shortLabel}
                    maxLength={60}
                    onChange={(event) => set("shortLabel", event.target.value)}
                  />
                </Field>
                <Field
                  label="Web address name"
                  hint="Used internally. Letters, numbers and dashes."
                >
                  <input
                    className={cn(inputClass, "font-mono")}
                    value={form.slug}
                    maxLength={80}
                    onChange={(event) => {
                      setSlugEdited(true);
                      set("slug", slugify(event.target.value));
                    }}
                  />
                </Field>
                <Field label="Description" className="sm:col-span-2">
                  <textarea
                    className={cn(inputClass, "min-h-16")}
                    value={form.description}
                    maxLength={400}
                    onChange={(event) => set("description", event.target.value)}
                  />
                </Field>
              </div>
              <Switch
                label="Show the number on the website"
                checked={form.showNumber}
                onChange={(value) => set("showNumber", value)}
              />
              <IconPicker
                value={form.icon || TYPE_ICON[form.category]}
                onChange={(value) => set("icon", value)}
              />
              <LogoField
                url={form.logoUrl}
                alt={form.logoAlt}
                onUrl={(value) => set("logoUrl", value)}
                onAlt={(value) => set("logoAlt", value)}
              />
              <fieldset>
                <legend className="mb-1.5 text-[0.82rem] font-medium text-slate-700">
                  Where it appears
                </legend>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {PLACEMENTS.map((placement) => (
                    <label
                      key={placement.key}
                      className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[0.82rem] hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-[var(--brand)]"
                        checked={form.placements.includes(placement.key)}
                        onChange={(event) =>
                          set(
                            "placements",
                            event.target.checked
                              ? [...form.placements, placement.key]
                              : form.placements.filter((key) => key !== placement.key),
                          )
                        }
                      />
                      <span>
                        <span className="block font-medium text-slate-800">{placement.label}</span>
                        <span className="text-slate-500">{placement.page}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Where this came from" hint="e.g. “CSLB website, checked 12/23/2026”.">
                <input
                  className={inputClass}
                  value={form.private.source}
                  maxLength={300}
                  onChange={(event) => setPrivate("source", event.target.value)}
                />
              </Field>
              <DocumentField
                path={form.private.documentPath}
                onPath={(value) => setPrivate("documentPath", value)}
              />
            </div>
          ) : null}
        </div>
      </form>
    </Drawer>
  );
}

function nameHint(category: Category) {
  if (category === "contractor_license") return "e.g. “Arizona Contractor License”.";
  if (category === "naics") return "The NAICS title, e.g. “Facilities Support Services”.";
  if (category === "training") return "e.g. “HAZWOPER 40”.";
  return undefined;
}

function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 px-4 py-2.5 hover:bg-slate-50">
      <span className="min-w-0">
        <span className="block text-[0.88rem] font-medium text-slate-800">{label}</span>
        {hint ? <span className="block text-[0.78rem] text-slate-500">{hint}</span> : null}
      </span>
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand/20",
          checked ? "bg-emerald-500" : "bg-slate-300",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </span>
    </label>
  );
}

function IconPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.82rem] font-medium text-slate-700">Icon</legend>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Icon">
        {ICONS.map((icon) => (
          <button
            key={icon}
            type="button"
            role="radio"
            aria-checked={value === icon}
            aria-label={icon.replace(/-/g, " ")}
            title={icon.replace(/-/g, " ")}
            onClick={() => onChange(icon)}
            className={cn(
              "grid size-9 place-items-center rounded-lg border transition-colors",
              value === icon
                ? "border-brand bg-brand text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-50",
            )}
          >
            <CredentialIcon name={icon} className="size-4" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function useUpload(kind: "logo" | "document") {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async (file: File) => {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("kind", kind);
      form.set("file", file);
      const result = await uploadCredentialFile({ data: form });
      return result.value;
    } catch (cause) {
      setError(errorText(cause));
      return null;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, upload };
}

function LogoField({
  url,
  alt,
  onUrl,
  onAlt,
}: {
  url: string;
  alt: string;
  onUrl: (value: string) => void;
  onAlt: (value: string) => void;
}) {
  const { busy, error, upload } = useUpload("logo");
  return (
    <div className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-[6rem_minmax(0,1fr)]">
      <div className="grid h-20 place-items-center rounded-md border border-dashed border-slate-200 bg-slate-50">
        {url ? (
          <img src={url} alt="" className="max-h-16 max-w-[5.5rem] object-contain" />
        ) : (
          <span className="text-[0.72rem] text-slate-400">No logo</span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[0.8rem] font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
            Upload logo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const value = await upload(file);
                if (value) onUrl(value);
              }}
            />
          </label>
          {url ? (
            <Button size="sm" variant="ghost" onClick={() => onUrl("")}>
              <X className="size-3.5" /> Remove
            </Button>
          ) : null}
          <span className="text-[0.74rem] text-slate-500">PNG, JPG or WebP, up to 2 MB.</span>
        </div>
        {error ? <p className="text-[0.8rem] text-rose-700">{error}</p> : null}
        <input
          className={inputClass}
          placeholder="Logo alt text (what the logo says)"
          aria-label="Logo alt text"
          value={alt}
          maxLength={200}
          onChange={(event) => onAlt(event.target.value)}
        />
      </div>
    </div>
  );
}

function DocumentField({ path, onPath }: { path: string; onPath: (value: string) => void }) {
  const { busy, error, upload } = useUpload("document");
  const [opening, setOpening] = useState(false);
  return (
    <div className="space-y-2 sm:col-span-2">
      <p className="text-[0.82rem] font-medium text-slate-700">Certificate file (private)</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[0.8rem] font-medium text-slate-700 shadow-sm hover:bg-slate-50">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />}
          {path ? "Replace file" : "Upload file"}
          <input
            type="file"
            accept="application/pdf,image/png,image/jpeg"
            className="sr-only"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const value = await upload(file);
              if (value) onPath(value);
            }}
          />
        </label>
        {path ? (
          <>
            <Button
              size="sm"
              variant="secondary"
              disabled={opening}
              onClick={async () => {
                setOpening(true);
                try {
                  const { url } = await getCredentialDocumentLink({ data: { path } });
                  if (url) window.open(url, "_blank", "noopener");
                } finally {
                  setOpening(false);
                }
              }}
            >
              <ExternalLink className="size-3.5" /> Open
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onPath("")}>
              <X className="size-3.5" /> Detach
            </Button>
          </>
        ) : null}
        <span className="text-[0.74rem] text-slate-500">
          PDF, PNG or JPG, up to 10 MB. Opens through a 5-minute private link.
        </span>
      </div>
      {error ? <p className="text-[0.8rem] text-rose-700">{error}</p> : null}
    </div>
  );
}

/** "Live on website · 3:42 PM", or the problem with a Retry button. */
export function LiveLine({
  status,
  onRetry,
}: {
  status: LiveStatus;
  onRetry?: (() => void) | undefined;
}) {
  if (status.state === "checking")
    return (
      <span className="flex items-center gap-2 text-slate-600">
        <Loader2 className="size-4 animate-spin" /> Saving and checking the website…
      </span>
    );
  if (status.state === "ok")
    return (
      <span className="flex items-center gap-2 font-medium text-emerald-700">
        <CheckCircle2 className="size-4" /> Live on website ·{" "}
        {new Date(status.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
      </span>
    );
  return (
    <span className="flex flex-wrap items-center gap-2 text-rose-700">
      <AlertTriangle className="size-4" /> Saved, but {status.message.charAt(0).toLowerCase()}
      {status.message.slice(1)}
      {onRetry ? (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          <RotateCcw className="size-3.5" /> Retry
        </Button>
      ) : null}
    </span>
  );
}
