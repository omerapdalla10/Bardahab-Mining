"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin/api";

interface ActivityRow {
  _id: string;
  userEmail: string;
  action: string;
  target: string | null;
  at: string;
}

export default function ActivityPage() {
  const [loaded, setLoaded] = useState(false);
  const [entries, setEntries] = useState<ActivityRow[]>([]);

  useEffect(() => {
    apiFetch<{ entries: ActivityRow[] }>("/admin/activity?pageSize=100").then((r) => setEntries(r.entries)).finally(() => setLoaded(true));
  }, []);

  if (!loaded) return <AdminSkeleton kind="table" />;

  return (
    <div>
      <h1 className="admin-title">Activity Log</h1>
      <div className="mt-4 admin-card overflow-x-auto">
        <table className="admin-table w-full text-left text-sm">
          <thead>
            <tr className="border-b border-graphite/15">
              <th className="p-3">When</th>
              <th className="p-3">User</th>
              <th className="p-3">Action</th>
              <th className="p-3">Target</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e._id} className="border-b border-graphite/10">
                <td className="p-3">{new Date(e.at).toLocaleString()}</td>
                <td className="p-3">{e.userEmail}</td>
                <td className="p-3">{e.action}</td>
                <td className="p-3">{e.target ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
