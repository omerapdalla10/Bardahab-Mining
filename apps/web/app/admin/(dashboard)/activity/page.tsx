"use client";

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
  const [entries, setEntries] = useState<ActivityRow[]>([]);

  useEffect(() => {
    apiFetch<{ entries: ActivityRow[] }>("/admin/activity?pageSize=100").then((r) => setEntries(r.entries));
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">Activity Log</h1>
      <div className="mt-4 overflow-x-auto rounded-sm border border-graphite/15 bg-white">
        <table className="w-full text-left text-sm">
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
