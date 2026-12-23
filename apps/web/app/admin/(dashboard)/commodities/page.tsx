"use client";

import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";

interface CommodityRow {
  _id: string;
  slug: string;
  order: number;
  visible: boolean;
  draft: { category: string; specifications: string };
  published: { category: string; specifications: string } | null;
}

export default function CommoditiesPage() {
  const [commodities, setCommodities] = useState<CommodityRow[]>([]);
  const [newSlug, setNewSlug] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newSpecs, setNewSpecs] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const result = await apiFetch<{ commodities: CommodityRow[] }>("/admin/commodities");
    setCommodities(result.commodities);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateDraft(id: string, patch: { category?: string; specifications?: string }) {
    await apiFetch(`/admin/commodities/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  }

  async function toggleVisible(commodity: CommodityRow) {
    await apiFetch(`/admin/commodities/${commodity._id}`, {
      method: "PATCH",
      body: JSON.stringify({ visible: !commodity.visible }),
    });
    load();
  }

  async function publish(id: string) {
    await apiFetch(`/admin/commodities/${id}/publish`, { method: "POST" });
    load();
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...commodities];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setCommodities(next);
    await apiFetch("/admin/commodities/reorder", {
      method: "POST",
      body: JSON.stringify({ order: next.map((c) => c._id) }),
    });
  }

  async function addCommodity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/admin/commodities", {
        method: "POST",
        body: JSON.stringify({ slug: newSlug, category: newCategory, specifications: newSpecs }),
      });
      setNewSlug("");
      setNewCategory("");
      setNewSpecs("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    }
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">Mineral Portfolio</h1>

      <div className="mt-4 space-y-4">
        {commodities.map((c, i) => (
          <div key={c._id} className="rounded-sm border border-graphite/15 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-graphite/50">/{c.slug}</p>
              <div className="flex items-center gap-2 text-sm">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30">
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === commodities.length - 1}
                  className="disabled:opacity-30"
                >
                  ↓
                </button>
                <button type="button" onClick={() => toggleVisible(c)} className="underline">
                  {c.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  onClick={() => publish(c._id)}
                  className="rounded-sm bg-gold px-2 py-1 text-xs font-medium text-graphite"
                >
                  Publish
                </button>
              </div>
            </div>
            <label className="mt-2 block">
              <span className="mb-1 block text-sm font-medium text-graphite/80">Category</span>
              <input
                defaultValue={c.draft.category}
                onBlur={(e) => updateDraft(c._id, { category: e.target.value })}
                className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="mt-2 block">
              <span className="mb-1 block text-sm font-medium text-graphite/80">Specifications</span>
              <textarea
                defaultValue={c.draft.specifications}
                onBlur={(e) => updateDraft(c._id, { specifications: e.target.value })}
                className="min-h-20 w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
              />
            </label>
            {!c.published && <p className="mt-2 text-xs text-graphite/50">Never published — not visible on the public site yet.</p>}
          </div>
        ))}
      </div>

      <form onSubmit={addCommodity} className="mt-6 space-y-2 rounded-sm border border-graphite/15 bg-white p-4">
        <h2 className="font-medium">Add a category</h2>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <input
          value={newSlug}
          onChange={(e) => setNewSlug(e.target.value)}
          placeholder="slug-like-this"
          required
          className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
        />
        <input
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Category name"
          required
          className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
        />
        <textarea
          value={newSpecs}
          onChange={(e) => setNewSpecs(e.target.value)}
          placeholder="Specifications"
          required
          className="min-h-20 w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
        />
        <button type="submit" className="rounded-sm bg-gold px-3 py-1.5 text-sm font-medium text-graphite">
          Add
        </button>
      </form>
    </div>
  );
}
