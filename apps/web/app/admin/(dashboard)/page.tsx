"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin/api";

interface InquiryListResponse {
  total: number;
}

export default function AdminDashboardPage() {
  const [newCount, setNewCount] = useState<number | null>(null);
  const [delivery, setDelivery] = useState<"ok" | "fault" | "checking">("checking");

  useEffect(() => {
    apiFetch<InquiryListResponse>("/admin/inquiries?status=New&pageSize=1")
      .then((r) => setNewCount(r.total))
      .catch(() => setNewCount(null));

    fetch("/api/health/delivery")
      .then((r) => setDelivery(r.ok ? "ok" : "fault"))
      .catch(() => setDelivery("fault"));
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
        <div className="rounded-sm border border-graphite/15 bg-white p-4">
          <p className="text-sm text-graphite/60">New inquiries</p>
          <p className="font-heading text-3xl">{newCount ?? "—"}</p>
        </div>
        <div className="rounded-sm border border-graphite/15 bg-white p-4">
          <p className="text-sm text-graphite/60">Email delivery</p>
          <p
            className={`font-heading text-3xl ${delivery === "fault" ? "text-red-700" : ""}`}
          >
            {delivery === "checking" ? "…" : delivery === "ok" ? "OK" : "Fault"}
          </p>
        </div>
      </div>
    </div>
  );
}
