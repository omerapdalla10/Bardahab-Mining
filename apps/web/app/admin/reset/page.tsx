"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";

function RequestResetForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await apiFetch("/auth/reset", { method: "POST", body: JSON.stringify({ email }) }).catch(() => {});
    setBusy(false);
    setSent(true);
  }

  if (sent) {
    return <p className="text-ivory">If that account exists, a reset link has been sent.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-ivory">
      <h1 className="font-heading text-xl text-gold">Reset Your Password</h1>
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite disabled:opacity-60"
      >
        {busy ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

function ConfirmResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/auth/reset/confirm", {
        method: "POST",
        body: JSON.stringify({ resetToken: token, password }),
      });
      router.replace("/admin/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-ivory">
      <h1 className="font-heading text-xl text-gold">Choose a New Password</h1>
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
        {busy ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}

function ResetPageContent() {
  const token = useSearchParams().get("token");
  return token ? <ConfirmResetForm token={token} /> : <RequestResetForm />;
}

export default function ResetPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-graphite px-4">
      <div className="w-full max-w-sm rounded-sm border border-gold/20 p-6">
        <Suspense fallback={null}>
          <ResetPageContent />
        </Suspense>
      </div>
    </main>
  );
}
