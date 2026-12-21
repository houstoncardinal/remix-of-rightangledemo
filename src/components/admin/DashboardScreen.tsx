import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  Inbox,
  LifeBuoy,
  Megaphone,
  MousePointerClick,
  Search,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import { ticketRef } from "@/data/admin";
import { conversionsOf, TrafficChart } from "./AnalyticsScreen";
import {
  Empty,
  Kpi,
  Loading,
  PageHeader,
  Panel,
  Pill,
  RankList,
  mergeCounts,
  pageLabel,
  sumBy,
  timeAgo,
  useAdminData,
  useAnalytics,
} from "./kit";
import { seoIssues, sitePages } from "./WebsiteScreen";

export function DashboardScreen() {
  const { data, isLoading } = useAdminData();
  const month = useAnalytics(30);
  if (isLoading || !data || month.isLoading || !month.data)
    return <Loading label="Loading your dashboard…" />;

  const days = month.data.current;
  // Compare the last 7 complete days with the 7 before them (today is still in progress).
  const week = days.slice(-8, -1);
  const lastWeek = days.slice(-15, -8);
  const visitors = sumBy(week, (d) => d.visitorCount);
  const views = sumBy(week, (d) => d.views);
  const conversions = conversionsOf(week);
  const requestsWeek = data.submissions.filter(
    (s) => !s.spam && Date.now() - new Date(s.createdAt).getTime() < 7 * 86_400_000,
  ).length;
  const requestsPrev = data.submissions.filter((s) => {
    const age = Date.now() - new Date(s.createdAt).getTime();
    return !s.spam && age >= 7 * 86_400_000 && age < 14 * 86_400_000;
  }).length;
  const unread = data.submissions.filter((s) => !s.read && !s.spam);
  const openTickets = data.tickets.filter((t) => t.status !== "resolved");
  const seoProblems = sitePages.filter((page) => seoIssues(page).length).length;
  const pages = mergeCounts(week.map((d) => d.pages)).map((row) => ({
    ...row,
    label: pageLabel(row.key),
  }));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const tasks: {
    done: boolean;
    title: string;
    body: string;
    to: "/admin/requests" | "/admin/support" | "/admin/website";
    icon: ReactNode;
  }[] = [
    {
      done: unread.length === 0,
      title: unread.length
        ? `${unread.length} unread website request${unread.length === 1 ? "" : "s"}`
        : "All website requests read",
      body: unread.length
        ? "Potential customers are waiting for a reply."
        : "Nice work — nothing waiting.",
      to: "/admin/requests",
      icon: <Inbox className="size-4" />,
    },
    {
      done: openTickets.length === 0,
      title: openTickets.length
        ? `${openTickets.length} open support ticket${openTickets.length === 1 ? "" : "s"}`
        : "No open support tickets",
      body: openTickets.length
        ? "Your web team is on it — follow progress in Support."
        : "Need a website change? Submit a ticket anytime.",
      to: "/admin/support",
      icon: <LifeBuoy className="size-4" />,
    },
    {
      done: seoProblems === 0,
      title: seoProblems
        ? `${seoProblems} page${seoProblems === 1 ? "" : "s"} need search-snippet fixes`
        : "Every search snippet is healthy",
      body: seoProblems
        ? "Titles or descriptions are longer than Google displays."
        : "Titles and descriptions fit Google’s limits.",
      to: "/admin/website",
      icon: <Search className="size-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}.`}
        description="Here’s how rightanglesolutionsinc.com performed over the last 7 full days."
        actions={
          <>
            <Link
              to="/admin/website"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <Megaphone className="size-4 text-slate-500" /> Post announcement
            </Link>
            <Link
              to="/admin/support"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-hover"
            >
              <LifeBuoy className="size-4" /> Request support
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi
          label="Visitors"
          value={visitors.toLocaleString()}
          current={visitors}
          previous={sumBy(lastWeek, (d) => d.visitorCount)}
          hint="vs last week"
          icon={<Users className="size-4" />}
        />
        <Kpi
          label="Page views"
          value={views.toLocaleString()}
          current={views}
          previous={sumBy(lastWeek, (d) => d.views)}
          hint="vs last week"
          icon={<Eye className="size-4" />}
        />
        <Kpi
          label="Conversions"
          value={conversions.toLocaleString()}
          current={conversions}
          previous={conversionsOf(lastWeek)}
          hint="Calls, requests, forms"
          icon={<MousePointerClick className="size-4" />}
        />
        <Kpi
          label="Website requests"
          value={requestsWeek}
          current={requestsWeek}
          previous={requestsPrev}
          hint={`${unread.length} unread`}
          icon={<Inbox className="size-4" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Website traffic"
          subtitle="Last 30 days"
          action={
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              Full analytics <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          {sumBy(days, (d) => d.views) ? (
            <TrafficChart rows={days} height={260} />
          ) : (
            <Empty title="Collecting your first visitors" icon={<Eye className="size-5" />}>
              Traffic appears here as soon as people visit the website.
            </Empty>
          )}
        </Panel>
        <Panel title="Needs attention" flush>
          <ul className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <li key={task.title}>
                <Link
                  to={task.to}
                  className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-slate-50"
                >
                  <span
                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${task.done ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                  >
                    {task.done ? <CheckCircle2 className="size-4" /> : task.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-brand-ink">{task.title}</span>
                    <span className="block text-xs text-slate-500">{task.body}</span>
                  </span>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Latest website requests"
          flush
          className="lg:col-span-2"
          action={
            <Link to="/admin/requests" className="text-sm font-medium text-brand hover:underline">
              View all
            </Link>
          }
        >
          {data.submissions.filter((s) => !s.spam).length ? (
            <ul className="divide-y divide-slate-100">
              {data.submissions
                .filter((s) => !s.spam)
                .slice(0, 5)
                .map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/admin/requests"
                      className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist-soft text-xs font-semibold text-brand">
                        {(item.fields.firstName[0] ?? "") + (item.fields.lastName[0] ?? "")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span
                            className={`truncate text-sm text-brand-ink ${item.read ? "" : "font-semibold"}`}
                          >
                            {item.fields.firstName} {item.fields.lastName}
                          </span>
                          {!item.read ? <Pill tone="blue">New</Pill> : null}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {item.fields.interest || "General inquiry"} · {item.fields.message}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">
                        {timeAgo(item.createdAt)}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty title="No website requests yet" icon={<Inbox className="size-5" />}>
                Messages from the Contact page will appear here.
              </Empty>
            </div>
          )}
        </Panel>
        <Panel title="Top pages this week">
          <RankList rows={pages} empty="No page views yet." max={6} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Support tickets"
          className="lg:col-span-2"
          flush
          action={
            <Link to="/admin/support" className="text-sm font-medium text-brand hover:underline">
              Open support
            </Link>
          }
        >
          {openTickets.length ? (
            <ul className="divide-y divide-slate-100">
              {openTickets.slice(0, 4).map((ticket) => (
                <li
                  key={ticket.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                >
                  <span className="min-w-0">
                    <span className="text-xs text-slate-400">{ticketRef(ticket.number)}</span>{" "}
                    <span className="font-medium text-brand-ink">{ticket.subject}</span>
                  </span>
                  <Pill tone={ticket.status === "in_progress" ? "amber" : "blue"} dot>
                    {ticket.status === "in_progress" ? "In progress" : "Open"}
                  </Pill>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty title="No open tickets" icon={<LifeBuoy className="size-5" />}>
                Everything’s running smoothly.
              </Empty>
            </div>
          )}
        </Panel>
        <Panel title="Quick actions" flush>
          <ul className="divide-y divide-slate-100 text-sm">
            {[
              {
                label: "Post a site announcement",
                to: "/admin/website" as const,
                icon: <Megaphone className="size-4" />,
              },
              {
                label: "Download website requests",
                to: "/admin/requests" as const,
                icon: <Inbox className="size-4" />,
              },
              {
                label: "Brand files & company facts",
                to: "/admin/resources" as const,
                icon: <FileText className="size-4" />,
              },
            ].map((action) => (
              <li key={action.label}>
                <Link
                  to={action.to}
                  className="flex items-center gap-3 px-5 py-3.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span className="text-slate-400">{action.icon}</span> {action.label}
                  <ArrowRight className="ml-auto size-4 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
