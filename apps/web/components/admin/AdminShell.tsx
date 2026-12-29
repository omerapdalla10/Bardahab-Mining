"use client";

import { AdminSkeleton, shapeForAdminPath } from "./AdminSkeleton";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ROLE_LABELS, type StaffRole } from "@bardahab/shared";
import { apiFetch } from "@/lib/admin/api";
import { useCurrentUser } from "@/lib/admin/useCurrentUser";
import { Icon, type IconName } from "./Icon";

type Item = { href: string; label: string; icon: IconName; roles: StaffRole[]; nested?: boolean };

const EVERYONE: StaffRole[] = ["editor", "inquiry_handler", "administrator"];
const EDITORS: StaffRole[] = ["editor", "administrator"];
const ADMINS: StaffRole[] = ["administrator"];

// One entry for every page of the website. "nested" entries sit under the one above.
const PAGE_ITEMS: Item[] = [
  ["home", "Home"],
  ["about", "About Us"],
  ["our-business", "Our Business"],
  ["our-business/gold", "Gold Trading", true],
  ["our-business/minerals", "Mineral Trading", true],
  ["our-business/mining-development", "Mining Development", true],
  ["minerals", "Mineral Portfolio"],
  ["operations", "Operations"],
  ["governance", "Governance"],
  ["contact", "Contact Us"],
  ["privacy", "Privacy Policy"],
  ["terms", "Terms of Use"],
  ["site", "Header & footer"],
].map(([path, label, nested]) => ({
  href: `/admin/pages/${path as string}`,
  label: label as string,
  nested: Boolean(nested),
  icon: "pages",
  roles: EDITORS,
}));

const PAGES_GROUP = "Website pages";

const NAV: { group: string; items: Item[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: "dashboard", roles: EVERYONE },
      { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries", roles: ["inquiry_handler", "administrator"] },
    ],
  },
  { group: PAGES_GROUP, items: PAGE_ITEMS },
  {
    group: "Website content",
    items: [
      { href: "/admin/commodities", label: "Minerals", icon: "minerals", roles: EDITORS },
      { href: "/admin/projects", label: "Projects", icon: "projects", roles: EDITORS },
      { href: "/admin/media", label: "Media", icon: "media", roles: EDITORS },
      { href: "/admin/translations", label: "Translations", icon: "language", roles: EDITORS },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: "settings", roles: ADMINS },
      { href: "/admin/users", label: "Users", icon: "users", roles: ADMINS },
      { href: "/admin/activity", label: "Activity Log", icon: "activity", roles: ADMINS },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const handlesInquiries = user?.role === "administrator" || user?.role === "inquiry_handler";

  useEffect(() => {
    setOpen(false);
    if (!handlesInquiries) return;
    apiFetch<{ total: number }>("/admin/inquiries?status=New&pageSize=1")
      .then((r) => setNewCount(r.total))
      .catch(() => setNewCount(0));
  }, [handlesInquiries, pathname]);

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] md:flex">
        <div aria-hidden="true" className="hidden w-64 shrink-0 bg-graphite md:block" />
        <div className="min-w-0 flex-1 p-4 sm:p-8">
          <AdminSkeleton kind={shapeForAdminPath(pathname)} />
        </div>
      </div>
    );
  }

  if (user === null) {
    if (typeof window !== "undefined") router.replace("/admin/login");
    return null;
  }

  async function handleSignOut() {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
  }

  const allItems = NAV.flatMap((g) => g.items);
  const here = allItems.find((item) => item.href === pathname) ?? allItems.find((item) => item.href !== "/admin" && pathname.startsWith(item.href));
  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const itemClass =
    "group relative flex items-center gap-3 rounded-lg px-3 text-sm font-medium text-ivory/80 transition-colors hover:bg-ivory/8 hover:text-ivory aria-[current=page]:bg-ivory/12 aria-[current=page]:font-semibold aria-[current=page]:text-ivory aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2 aria-[current=page]:before:left-0 aria-[current=page]:before:w-[3px] aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-gold";

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-graphite md:flex">
      <header className="flex items-center justify-between bg-graphite px-4 py-3 text-ivory md:hidden">
        <p className="font-heading text-lg text-gold">Bardahab Admin</p>
        <button type="button" aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen(!open)} className="p-2">
          <Icon name="menu" />
          <span className="sr-only">Menu</span>
        </button>
      </header>

      <aside
        id="admin-menu"
        className={`${open ? "flex" : "hidden"} flex-col bg-graphite text-ivory md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0`}
      >
        <div className="hidden h-[4.5rem] items-center gap-3 border-b border-ivory/10 px-5 md:flex">
          <span aria-hidden="true" className="font-heading flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-xl font-semibold text-graphite">
            B
          </span>
          <div className="leading-tight">
            <p className="font-heading text-lg font-semibold">Bardahab</p>
            <p className="text-xs text-ivory/60">Website dashboard</p>
          </div>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
          {NAV.map(({ group, items }) => {
            const visible = items.filter((item) => item.roles.includes(user.role));
            if (visible.length === 0) return null;
            const collapsible = group === PAGES_GROUP;
            return (
              <div key={group} className="mt-5 first:mt-0">
                {collapsible ? (
                  <button
                    type="button"
                    aria-expanded={pagesOpen}
                    aria-controls="admin-pages"
                    onClick={() => setPagesOpen(!pagesOpen)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ivory/80 hover:bg-ivory/8 hover:text-ivory"
                  >
                    <Icon name="pages" />
                    {group}
                    <Icon name="chevron" className={`ml-auto h-4 w-4 transition-transform ${pagesOpen ? "rotate-180" : ""}`} />
                  </button>
                ) : (
                  <p className="mb-1.5 px-3 text-[0.6875rem] font-semibold uppercase tracking-widest text-ivory/65">{group}</p>
                )}
                <ul
                  id={collapsible ? "admin-pages" : undefined}
                  hidden={collapsible && !pagesOpen}
                  className={collapsible ? "ml-5 mt-1 space-y-0.5 border-l border-ivory/12 pl-2" : "space-y-0.5"}
                >
                  {visible.map((item) => {
                    const current =
                      item.href === "/admin" || item.href.startsWith("/admin/pages/")
                        ? pathname === item.href
                        : pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={current ? "page" : undefined}
                          className={`${itemClass} ${collapsible ? "py-1.5" : "py-2.5"} ${item.nested ? "ml-3" : ""}`}
                        >
                          {!collapsible && <Icon name={item.icon} className="h-5 w-5 group-aria-[current=page]:text-gold" />}
                          {item.label}
                          {item.icon === "inquiries" && newCount > 0 && (
                            <span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-graphite">
                              {newCount}
                              <span className="sr-only"> new</span>
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="m-3 flex items-center gap-3 rounded-xl bg-ivory/8 p-3">
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-semibold text-graphite">
            {initials}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-ivory/60">{ROLE_LABELS[user.role]}</p>
          </div>
          <button type="button" onClick={handleSignOut} title="Sign out" className="cursor-pointer rounded-lg p-2 text-ivory/70 hover:bg-ivory/10 hover:text-gold">
            <Icon name="signout" />
            <span className="sr-only">Sign out</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="hidden h-[4.5rem] items-center justify-between border-b border-graphite/8 bg-white px-8 md:flex">
          <p className="text-sm text-graphite/70">
            Dashboard
            {here && here.href !== "/admin" && (
              <>
                <span aria-hidden="true" className="mx-2">/</span>
                <span className="font-semibold text-graphite">{here.label}</span>
              </>
            )}
          </p>
          <a href="/" target="_blank" rel="noreferrer" className="admin-btn-secondary">
            View website <Icon name="external" className="h-4 w-4" />
          </a>
        </header>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
