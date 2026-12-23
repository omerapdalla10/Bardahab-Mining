"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";

function InviteForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/auth/invite/accept", {
        method: "POST",
        body: JSON.stringify({ inviteToken: token, password }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="text-ivory">
        <p>Your account is active.</p>
        <button
          type="button"
          onClick={() => router.replace("/admin/login")}
          className="mt-4 w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-ivory">
      <h1 className="font-heading text-xl text-gold">Set Your Password</h1>
      {error && (
        <p role="alert" className="rounded-sm border border-gold/40 p-3 text-sm">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          New password (at least 12 characters)
        </label>
        <input
          id="password"
          type="password"
          minLength={12}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite disabled:opacity-60"
      >
        {busy ? "Saving…" : "Activate account"}
      </button>
    </form>
  );
}

export default function InviteAcceptPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-graphite px-4">
      <div className="w-full max-w-sm rounded-sm border border-gold/20 p-6">
        <Suspense fallback={null}>
          <InviteForm />
        </Suspense>
      </div>
    </main>
  );
}
