"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { AREA_LABELS, AREAS_OF_INTEREST, type AreaOfInterest } from "@bardahab/shared";
import { apiFetch, ApiError } from "@/lib/admin/api";

interface SettingsDoc {
  companyName: string;
  streetAddress: string | null;
  city: string;
  phone: string | null;
  hours: string;
  mapUrl: string | null;
  desks: { general: string; trading: string; projects: string };
  routing: Record<AreaOfInterest, "general" | "trading" | "projects">;
  submissionLimitPerHour: number;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsDoc | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ settings: SettingsDoc }>("/admin/settings").then((r) => setSettings(r.settings));
  }, []);

  if (!settings) return <AdminSkeleton kind="form" />;

  async function save() {
    if (!settings) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await apiFetch<{ settings: SettingsDoc }>("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(settings),
      });
      setSettings(result.settings);
      setMessage("Saved. The public site reflects this within a few minutes.");
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="admin-title">Settings</h1>
      <p className="mt-1 text-sm text-graphite/80">
        Contact details, hours and desk routing. Changes show on the public site.
      </p>

      {message && <p className="mt-3 rounded-sm border border-graphite/20 bg-white p-3 text-sm">{message}</p>}

      <div className="admin-card mt-5 grid items-end gap-4 p-6 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Company name</span>
          <input
            value={settings.companyName}
            onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
            className="w-full admin-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Street address (leave blank until confirmed)</span>
          <input
            value={settings.streetAddress ?? ""}
            onChange={(e) => setSettings({ ...settings, streetAddress: e.target.value || null })}
            className="w-full admin-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">City</span>
          <input
            value={settings.city}
            onChange={(e) => setSettings({ ...settings, city: e.target.value })}
            className="w-full admin-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">
            Phone (international format, e.g. +252 …)
          </span>
          <input
            value={settings.phone ?? ""}
            onChange={(e) => setSettings({ ...settings, phone: e.target.value || null })}
            className="w-full admin-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Hours</span>
          <input
            value={settings.hours}
            onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
            className="w-full admin-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Map link</span>
          <input
            value={settings.mapUrl ?? ""}
            onChange={(e) => setSettings({ ...settings, mapUrl: e.target.value || null })}
            className="w-full admin-field"
          />
        </label>

        <h2 className="admin-card-title border-t border-graphite/10 pt-4 sm:col-span-2">Desks</h2>
        {(["general", "trading", "projects"] as const).map((desk) => (
          <label key={desk} className="block">
            <span className="mb-1 block text-sm font-medium capitalize text-graphite/80">{desk}</span>
            <input
              type="email"
              value={settings.desks[desk]}
              onChange={(e) => setSettings({ ...settings, desks: { ...settings.desks, [desk]: e.target.value } })}
              className="w-full admin-field"
            />
          </label>
        ))}

        <h2 className="admin-card-title border-t border-graphite/10 pt-4 sm:col-span-2">Inquiry routing</h2>
        {AREAS_OF_INTEREST.map((area) => (
          <label key={area} className="block">
            <span className="mb-1 block text-sm font-medium text-graphite/80">{AREA_LABELS[area]}</span>
            <select
              value={settings.routing[area]}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  routing: { ...settings.routing, [area]: e.target.value as "general" | "trading" | "projects" },
                })
              }
              className="w-full admin-field capitalize"
            >
              {(["general", "trading", "projects"] as const).map((desk) => (
                <option key={desk} value={desk}>
                  {desk}
                </option>
              ))}
            </select>
          </label>
        ))}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">
            Inquiry submissions allowed per hour, per visitor
          </span>
          <input
            type="number"
            min={1}
            value={settings.submissionLimitPerHour}
            onChange={(e) => setSettings({ ...settings, submissionLimitPerHour: Number(e.target.value) })}
            className="w-32 admin-field"
          />
        </label>

        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="admin-btn justify-self-start sm:col-span-2"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
