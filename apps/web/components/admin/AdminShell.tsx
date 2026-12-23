"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ROLE_LABELS, type StaffRole } from "@bardahab/shared";
import { apiFetch } from "@/lib/admin/api";
import { useCurrentUser } from "@/lib/admin/useCurrentUser";

const NAV: { href: string; label: string; roles: StaffRole[] }[] = [
  { href: "/admin", label: "Dashboard", roles: ["editor", "inquiry_handler", "administrator"] },
  { href: "/admin/inquiries", label: "Inquiries", roles: ["inquiry_handler", "administrator"] },
  { href: "/admin/pages", label: "Pages", roles: ["editor", "administrator"] },
  { href: "/admin/commodities", label: "Minerals", roles: ["editor", "administrator"] },
  { href: "/admin/media", label: "Media", roles: ["editor", "administrator"] },
  { href: "/admin/settings", label: "Settings", roles: ["administrator"] },
  { href: "/admin/users", label: "Users", roles: ["administrator"] },
  { href: "/admin/activity", label: "Activity Log", roles: ["administrator"] },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <p className="text-graphite">Loading…</p>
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

  return (
    <div className="flex min-h-screen bg-ivory text-graphite">
      <aside className="w-56 shrink-0 border-r border-graphite/10 bg-graphite text-ivory">
        <div className="p-4">
          <p className="font-heading text-gold">Bardahab Admin</p>
          <p className="mt-1 text-sm text-ivory/70">
            {user.name} &middot; {ROLE_LABELS[user.role]}
          </p>
        </div>
        <nav aria-label="Admin">
          <ul>
            {NAV.filter((item) => item.roles.includes(user.role)).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="block px-4 py-2 hover:underline aria-[current=page]:bg-ivory/10 aria-[current=page]:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={handleSignOut}
          className="mx-4 mt-6 rounded-sm border border-gold px-3 py-1.5 text-sm text-gold hover:underline"
        >
          Sign out
        </button>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
