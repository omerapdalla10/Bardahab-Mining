"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AREA_LABELS, type AreaOfInterest, type InquiryStatus } from "@bardahab/shared";
import { apiFetch } from "@/lib/admin/api";
import { useCurrentUser } from "@/lib/admin/useCurrentUser";
import { Icon, type IconName } from "@/components/admin/Icon";
import { InquiryChart } from "@/components/admin/InquiryChart";

interface Inquiry {
  _id: string;
  receivedAt: string;
  fullName: string;
  area: AreaOfInterest;
  status: InquiryStatus;
}

const DAY = 86_400_000;

const statusStyle: Record<InquiryStatus, string> = {
  New: "bg-gold/15 text-[#6b4712]",
  "In Progress": "bg-blue-50 text-blue-900",
  Closed: "bg-green-50 text-green-900",
  Spam: "bg-red-50 text-red-900",
};

const PAGES = [
  ["home", "Home"],
  ["about", "About Us"],
  ["our-business", "Our Business"],
  ["minerals", "Minerals"],
  ["operations", "Operations"],
  ["governance", "Governance"],
  ["contact", "Contact Us"],
  ["site", "Header & footer"],
] as const;

/** Newest first, page by page, until the list passes `since`. */
async function inquiriesSince(since: number): Promise<Inquiry[]> {
  const all: Inquiry[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await apiFetch<{ inquiries: Inquiry[]; total: number }>(`/admin/inquiries?pageSize=100&page=${page}`);
    all.push(...r.inquiries);
    const oldest = r.inquiries.at(-1);
    if (!oldest || all.length >= r.total || Date.parse(oldest.receivedAt) < since) break;
  }
  return all;
}

export default function AdminDashboardPage() {
  const user = useCurrentUser();
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[] | null>(null);
  const [newCount, setNewCount] = useState<number | null>(null);
  const [draftProjects, setDraftProjects] = useState(0);
  const [draftMinerals, setDraftMinerals] = useState(0);
  const [delivery, setDelivery] = useState<"ok" | "fault" | "checking">("checking");
  const [search, setSearch] = useState("");

  const handles = user?.role === "administrator" || user?.role === "inquiry_handler";
  const edits = user?.role === "administrator" || user?.role === "editor";

  useEffect(() => {
    fetch("/api/health/delivery")
      .then((r) => setDelivery(r.ok ? "ok" : "fault"))
      .catch(() => setDelivery("fault"));
  }, []);

  useEffect(() => {
    if (!handles) return;
    inquiriesSince(Date.now() - 91 * DAY).then(setInquiries).catch(() => setInquiries(null));
    apiFetch<{ total: number }>("/admin/inquiries?status=New&pageSize=1")
      .then((r) => setNewCount(r.total))
      .catch(() => setNewCount(null));
  }, [handles]);

  useEffect(() => {
    if (!edits) return;
    apiFetch<{ projects: { publishedAt: string | null }[] }>("/admin/projects")
      .then((r) => setDraftProjects(r.projects.filter((p) => !p.publishedAt).length))
      .catch(() => {});
    apiFetch<{ commodities: { published: unknown }[] }>("/admin/commodities")
      .then((r) => setDraftMinerals(r.commodities.filter((c) => !c.published).length))
      .catch(() => {});
  }, [edits]);

  if (!user) return null;

  const real = (inquiries ?? []).filter((i) => i.status !== "Spam");
  const age = (i: Inquiry) => Date.now() - Date.parse(i.receivedAt);
  const thisWeek = real.filter((i) => age(i) < 7 * DAY).length;
  const lastWeek = real.filter((i) => age(i) >= 7 * DAY && age(i) < 14 * DAY).length;
  const lastMonth = real.filter((i) => age(i) < 30 * DAY).length;
  const waiting = real.filter((i) => i.status === "New" && age(i) > 2 * DAY).length;
  const change = thisWeek - lastWeek;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  const stats: { label: string; value: string | number; note: string; icon: IconName; tone: string }[] = [
    ...(handles
      ? [
          {
            label: "New inquiries",
            value: newCount ?? "—",
            note: change === 0 ? "Same as last week" : `${Math.abs(change)} ${change > 0 ? "more" : "fewer"} received than last week`,
            icon: "inquiries" as const,
            tone: "bg-gold/15 text-[#85591a]",
          },
          { label: "Received", value: inquiries ? lastMonth : "—", note: "Last 30 days", icon: "projects" as const, tone: "bg-blue-50 text-blue-800" },
          {
            label: "Waiting",
            value: inquiries ? waiting : "—",
            note: "New for over 2 days",
            icon: "clock" as const,
            tone: waiting > 0 ? "bg-red-50 text-red-700" : "bg-graphite/5 text-graphite",
          },
        ]
      : []),
    {
      label: "Email delivery",
      value: delivery === "checking" ? "…" : delivery === "ok" ? "OK" : "Fault",
      note: delivery === "fault" ? "Check the email settings" : "Inquiry notifications",
      icon: delivery === "fault" ? "alert" : "check",
      tone: delivery === "fault" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800",
    },
  ];

  const attention = [
    waiting > 0 && { text: `${waiting} ${waiting === 1 ? "inquiry has" : "inquiries have"} waited over 2 days`, link: "Reply now", href: "/admin/inquiries" },
    draftProjects > 0 && { text: `${draftProjects} ${draftProjects === 1 ? "project is" : "projects are"} still a draft`, link: "Review and publish", href: "/admin/projects" },
    draftMinerals > 0 && { text: `${draftMinerals} mineral ${draftMinerals === 1 ? "category is" : "categories are"} not published`, link: "Review and publish", href: "/admin/commodities" },
    delivery === "fault" && { text: "Email delivery has a fault", link: "Check settings", href: "/admin/settings" },
  ].filter((a) => a !== false);

  const actions: { label: string; href: string; icon: IconName; show: boolean }[] = [
    { label: "Read inquiries", href: "/admin/inquiries", icon: "inquiries", show: handles },
    { label: "Edit minerals", href: "/admin/commodities", icon: "minerals", show: edits },
    { label: "Add a project", href: "/admin/projects", icon: "projects", show: edits },
    { label: "Upload media", href: "/admin/media", icon: "media", show: edits },
    { label: "Invite a user", href: "/admin/users", icon: "users", show: user.role === "administrator" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#85591a]">{today}</p>
          <h1 className="admin-title mt-1">
            {greeting}, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-graphite/65">
            {handles && newCount !== null
              ? `${newCount} ${newCount === 1 ? "inquiry is" : "inquiries are"} waiting for a reply.`
              : "Here is your website at a glance."}
          </p>
        </div>
        {handles && (
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/admin/inquiries?search=${encodeURIComponent(search)}`);
            }}
            className="flex w-full gap-2 sm:w-auto"
          >
            <div className="relative min-w-0 flex-1">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite/50" />
              <input
                type="search"
                aria-label="Search inquiries"
                placeholder="Search inquiries"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="admin-field w-full pl-9 sm:w-72"
              />
            </div>
            <button type="submit" className="admin-btn">
              Search
            </button>
          </form>
        )}
      </header>

      <dl className={`grid gap-3 sm:gap-4 ${stats.length > 1 ? "grid-cols-2 xl:grid-cols-4" : ""}`}>
        {stats.map((stat) => (
          <div key={stat.label} className="admin-card p-4 sm:p-5">
            <dt className="flex items-center justify-between gap-3 text-sm font-medium text-graphite/65">
              {stat.label}
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                <Icon name={stat.icon} />
              </span>
            </dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight">{stat.value}</dd>
            <dd className="mt-1 text-xs text-graphite/65">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        {handles && (
          <section className="admin-card min-w-0 p-6 xl:col-span-2">
            {inquiries ? <InquiryChart received={real.map((i) => new Date(i.receivedAt))} /> : <AdminSkeleton kind="chart" label="Loading inquiries" />}
          </section>
        )}

        <section className="admin-card p-6">
          <h2 className="admin-card-title">Needs your attention</h2>
          {attention.length === 0 ? (
            <div className="mt-4 flex flex-col items-center rounded-xl bg-green-50 px-4 py-8 text-center text-green-900">
              <Icon name="check" className="h-7 w-7" />
              <p className="mt-2 text-sm font-medium">Nothing is waiting. Good work.</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {attention.map((a) => (
                <li key={a.text}>
                  <Link href={a.href} className="group flex items-start gap-3 rounded-xl border border-graphite/8 p-3 hover:border-gold hover:bg-gold/5">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 text-[#85591a]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{a.text}</span>
                      <span className="mt-0.5 block text-xs font-semibold text-[#85591a] group-hover:underline">{a.link}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {edits && (
        <section>
          <h2 className="admin-card-title">Edit your website</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {PAGES.map(([slug, label]) => (
              <li key={slug}>
                <Link href={`/admin/pages/${slug}`} className="admin-card group flex h-full items-center gap-3 p-4 transition hover:border-gold motion-safe:hover:-translate-y-0.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-graphite text-gold">
                    <Icon name="pages" className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium">{label}</span>
                  <Icon name="arrow" className="hidden h-4 w-4 text-graphite/40 group-hover:text-graphite sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-3">
        {handles && (
          <section className="admin-card min-w-0 p-6 xl:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="admin-card-title">Latest inquiries</h2>
              <Link href="/admin/inquiries" className="text-sm font-semibold text-[#85591a] hover:underline">
                View all
              </Link>
            </div>
            {real.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-graphite/20 p-8 text-center text-sm text-graphite/65">No inquiries yet.</p>
            ) : (
              <div role="region" aria-label="Latest inquiries table" tabIndex={0} className="mt-3 overflow-x-auto">
                <table className="admin-table w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th scope="col">From</th>
                      <th scope="col">Interested in</th>
                      <th scope="col">Received</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {real.slice(0, 5).map((i) => (
                      <tr key={i._id}>
                        <td>
                          <span className="flex items-center gap-3 font-semibold">
                            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-graphite/8 text-xs">
                              {i.fullName.charAt(0).toUpperCase()}
                            </span>
                            {i.fullName}
                          </span>
                        </td>
                        <td>{AREA_LABELS[i.area]}</td>
                        <td className="whitespace-nowrap">{new Date(i.receivedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                        <td>
                          <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[i.status]}`}>{i.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="admin-card p-6">
          <h2 className="admin-card-title">Quick actions</h2>
          <ul className="mt-3 space-y-1">
            {actions
              .filter((a) => a.show)
              .map((a) => (
                <li key={a.label}>
                  <Link href={a.href} className="group flex items-center gap-3 rounded-xl p-2 text-sm font-medium hover:bg-graphite/[0.04]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/15 text-[#85591a]">
                      <Icon name={a.icon} className="h-4 w-4" />
                    </span>
                    <span className="flex-1">{a.label}</span>
                    <Icon name="arrow" className="h-4 w-4 text-graphite/40 group-hover:text-graphite" />
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
