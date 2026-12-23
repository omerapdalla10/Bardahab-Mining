"use client";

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

  if (!settings) return <p>Loading…</p>;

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
    <div className="max-w-xl">
      <h1 className="font-heading text-2xl font-semibold">Settings</h1>
      <p className="mt-1 text-sm text-graphite/60">
        Contact details, hours and desk routing (CMS-08) — no developer needed.
      </p>

      {message && <p className="mt-3 rounded-sm border border-graphite/20 bg-white p-3 text-sm">{message}</p>}

      <div className="mt-4 space-y-3 rounded-sm border border-graphite/15 bg-white p-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Company name</span>
          <input
            value={settings.companyName}
            onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Street address (D-1 — leave blank until confirmed)</span>
          <input
            value={settings.streetAddress ?? ""}
            onChange={(e) => setSettings({ ...settings, streetAddress: e.target.value || null })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">City</span>
          <input
            value={settings.city}
            onChange={(e) => setSettings({ ...settings, city: e.target.value })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">
            Phone (international format, e.g. +252 …)
          </span>
          <input
            value={settings.phone ?? ""}
            onChange={(e) => setSettings({ ...settings, phone: e.target.value || null })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Hours</span>
          <input
            value={settings.hours}
            onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">Map link</span>
          <input
            value={settings.mapUrl ?? ""}
            onChange={(e) => setSettings({ ...settings, mapUrl: e.target.value || null })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>

        <h2 className="pt-2 font-medium">Desks</h2>
        {(["general", "trading", "projects"] as const).map((desk) => (
          <label key={desk} className="block">
            <span className="mb-1 block text-sm font-medium capitalize text-graphite/80">{desk}</span>
            <input
              type="email"
              value={settings.desks[desk]}
              onChange={(e) => setSettings({ ...settings, desks: { ...settings.desks, [desk]: e.target.value } })}
              className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
            />
          </label>
        ))}

        <h2 className="pt-2 font-medium">Inquiry routing</h2>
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
              className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm capitalize"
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
            Inquiry submissions allowed per hour, per visitor (INQ-11)
          </span>
          <input
            type="number"
            min={1}
            value={settings.submissionLimitPerHour}
            onChange={(e) => setSettings({ ...settings, submissionLimitPerHour: Number(e.target.value) })}
            className="w-32 rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>

        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded-sm bg-gold px-4 py-1.5 text-sm font-medium text-graphite disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
