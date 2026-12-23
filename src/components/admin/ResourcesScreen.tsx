import { ArrowUpRight, Download } from "lucide-react";

import { capabilities } from "@/data/capabilities";
import { Link } from "@tanstack/react-router";

import { capabilityStatement, companyInfo, pastPerformance } from "@/data/company";
import { label, ofCategory, shownNumber } from "@/lib/credentials/model";
import { useCredentials } from "@/components/site/credentials/context";
import {
  INDEED_URL,
  CONTACT_EMAIL,
  INFO_EMAIL,
  EMERGENCY_PHONE,
  HEADQUARTERS,
  OFFICE_PHONE,
  REVIEW_URL,
  SERVICE_REQUEST_URL,
} from "@/data/site";
import { CopyButton, Fill, PageHeader, Panel, Screen } from "./kit";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 first:pt-0 last:border-b-0 last:pb-0">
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
  const { items } = useCredentials();
  const numbered = items.filter((item) => item.category !== "naics" && shownNumber(item));

  return (
    <Screen>
      <PageHeader
        title="Company resources"
        description="Brand files and approved company facts, ready to copy into proposals, bids, emails and vendor forms."
      />

      <Fill className="grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
        <Panel fill title="Brand assets" subtitle="Official logo files and quick links.">
          <ul className="grid grid-cols-3 gap-2">
            {assets.map((asset) => (
              <li key={asset.href} className="overflow-hidden rounded-xl border border-slate-200">
                <div
                  className={`grid h-16 place-items-center ${asset.dark ? "bg-[#1a2747]" : "bg-slate-50"}`}
                >
                  <img src={asset.preview} alt="" className="max-h-9 w-auto max-w-[75%]" />
                </div>
                <a
                  href={asset.href}
                  download
                  className="flex items-center justify-between gap-1 border-t border-slate-200 px-2 py-1.5 text-[0.7rem] font-medium leading-tight text-slate-700 hover:bg-slate-50"
                  title={`Download ${asset.label}`}
                >
                  {asset.label} <Download className="size-3.5 shrink-0 text-slate-400" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">
            Brand colors: Navy <span className="font-mono">#334A76</span> · Mist{" "}
            <span className="font-mono">#B9C0D8</span>
          </p>
          <ul className="mt-3 grid gap-1.5">
            {[
              { label: "Service request hub (Jobber)", href: SERVICE_REQUEST_URL },
              { label: "Google reviews", href: REVIEW_URL },
              { label: "Careers on Indeed", href: INDEED_URL },
              { label: "SAM.gov entity search", href: "https://sam.gov/search/?index=ei" },
            ].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-1.5 text-[0.82rem] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {link.label} <ArrowUpRight className="size-3.5 text-slate-400" />
                </a>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          fill
          title="Registrations"
          subtitle="Live from Licenses & Credentials"
          action={
            <Link
              to="/admin/credentials"
              className="text-[0.8rem] font-medium text-brand hover:underline"
            >
              Manage
            </Link>
          }
        >
          <Fact label="Legal name" value="Right Angle Solutions, Inc." />
          {numbered.map((item) => (
            <Fact key={item.id} label={item.name} value={shownNumber(item)} />
          ))}
        </Panel>
        <Panel fill title="Contacts">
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
        <Panel fill title="Codes & credentials">
          <Fact
            label="NAICS codes"
            value={ofCategory(items, "naics")
              .map((n) => n.number)
              .join(", ")}
          />
          <Fact
            label="Certifications & training"
            value={ofCategory(items, "certification", "training").map(label).join(" · ")}
          />
          <Fact
            label="Registrations & compliance"
            value={ofCategory(items, "government_registration", "compliance")
              .map(label)
              .join(" · ")}
          />
          <Fact label="Core capabilities" value={capabilities.map((c) => c.title).join(", ")} />
        </Panel>
        <Panel
          fill
          title="Company overview"
          subtitle="Approved boilerplate from the capability statement."
          action={<CopyButton value={boilerplate} label="company overview" />}
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {boilerplate}
          </p>
        </Panel>
        <Panel fill title="Past performance">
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
      </Fill>
    </Screen>
  );
}
