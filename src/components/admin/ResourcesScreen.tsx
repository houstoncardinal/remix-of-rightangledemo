import { ArrowUpRight, Download } from "lucide-react";

import { capabilities } from "@/data/capabilities";
import {
  capabilityStatement,
  companyInfo,
  credentialNames,
  governmentRegistrations,
  naicsCodes,
  pastPerformance,
} from "@/data/company";
import {
  CAREERS_URL,
  CONTACT_EMAIL,
  INFO_EMAIL,
  EMERGENCY_PHONE,
  HEADQUARTERS,
  OFFICE_PHONE,
  REVIEW_URL,
  SERVICE_REQUEST_URL,
  registrations,
} from "@/data/site";
import { CopyButton, PageHeader, Panel } from "./kit";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-b-0">
      <span className="min-w-0">
        <span className="block text-xs font-medium text-slate-500">{label}</span>
        <span className="mt-0.5 block break-words text-sm font-medium text-slate-800">{value}</span>
      </span>
      <CopyButton value={value} label={label} />
    </div>
  );
}

const assets = [
  {
    label: "Logo — full color (SVG)",
    href: "/brand/ras-logo.svg",
    preview: "/brand/ras-logo.svg",
    dark: false,
  },
  {
    label: "Logo — white (SVG)",
    href: "/brand/ras-logo-white.svg",
    preview: "/brand/ras-logo-white.svg",
    dark: true,
  },
  {
    label: "App icon (PNG, 270px)",
    href: "/brand/favicon-270x270.png",
    preview: "/brand/favicon-270x270.png",
    dark: false,
  },
];

export function ResourcesScreen() {
  const boilerplate = capabilityStatement.introduction.slice(0, 2).join("\n\n");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company resources"
        description="Brand files and approved company facts — ready to copy into proposals, bids, emails and vendor forms."
      />

      <Panel
        title="Brand assets"
        subtitle="Official logo files for presentations, vehicles, uniforms and partner sites."
      >
        <ul className="grid gap-4 sm:grid-cols-3">
          {assets.map((asset) => (
            <li key={asset.href} className="overflow-hidden rounded-xl border border-slate-200">
              <div
                className={`grid h-32 place-items-center ${asset.dark ? "bg-[#1a2747]" : "bg-slate-50"}`}
              >
                <img src={asset.preview} alt="" className="max-h-16 w-auto max-w-[70%]" />
              </div>
              <a
                href={asset.href}
                download
                className="flex items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {asset.label} <Download className="size-4 text-slate-400" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          Brand colors: Navy <span className="font-mono">#334A76</span> · Mist{" "}
          <span className="font-mono">#B9C0D8</span>
        </p>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Registrations">
          <Fact label="Legal name" value="Right Angle Solutions, Inc." />
          <Fact label="UEI" value={companyInfo.uei} />
          <Fact label="CAGE code" value={companyInfo.cage} />
          <Fact label="Business classification" value={companyInfo.classification} />
          <Fact label="CMMC" value={companyInfo.cmmc} />
          {registrations.map((r) => (
            <Fact key={r.label} label={`${r.label} number`} value={r.value} />
          ))}
        </Panel>
        <Panel title="Contacts">
          <Fact
            label="Government contracting"
            value={`${companyInfo.pointOfContact.title} — ${companyInfo.pointOfContact.label}`}
          />
          <Fact label="POC email" value={companyInfo.pointOfContact.email} />
          <Fact label="POC phone" value={companyInfo.pointOfContact.phone} />
          <Fact label="Office" value={OFFICE_PHONE} />
          <Fact label="24/7 emergency" value={EMERGENCY_PHONE} />
          <Fact label="Service email" value={CONTACT_EMAIL} />
          <Fact label="General email" value={INFO_EMAIL} />
          <Fact label="Headquarters" value={HEADQUARTERS} />
        </Panel>
        <Panel title="Codes & credentials">
          <Fact label="NAICS codes" value={naicsCodes.map((n) => n.code).join(", ")} />
          <Fact label="Certifications" value={credentialNames.join(" · ")} />
          <Fact label="Government registrations" value={governmentRegistrations.join(" · ")} />
          <Fact label="Core capabilities" value={capabilities.map((c) => c.title).join(", ")} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Company overview"
          subtitle="Approved boilerplate from the capability statement."
          action={<CopyButton value={boilerplate} label="company overview" />}
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {boilerplate}
          </p>
        </Panel>
        <Panel title="Past performance">
          <ul className="divide-y divide-slate-100">
            {pastPerformance.map((item) => {
              const line = `${item.client} — ${item.scope} (${item.metric.value} ${item.metric.label.toLowerCase()})`;
              return (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-sm">
                    <span className="font-medium text-brand-ink">{item.client}</span>
                    <span className="block text-xs text-slate-500">
                      {item.scope} · {item.metric.value} {item.metric.label.toLowerCase()}
                    </span>
                  </span>
                  <CopyButton value={line} label={item.client} />
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <Panel title="Quick links">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Service request hub (Jobber)", href: SERVICE_REQUEST_URL },
            { label: "Google reviews", href: REVIEW_URL },
            { label: "Careers on Indeed", href: CAREERS_URL },
            { label: "SAM.gov entity search", href: "https://sam.gov/search/?index=ei" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              {link.label} <ArrowUpRight className="size-4 text-slate-400" />
            </a>
          ))}
        </div>
      </Panel>
    </div>
  );
}
