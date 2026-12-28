"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";

type Step =
  | { kind: "credentials" }
  | { kind: "totp_setup"; setupToken: string; qrCodeDataUrl: string; secretForManualEntry: string }
  | { kind: "totp_code"; challengeToken: string }
  | { kind: "recovery_codes"; codes: string[] };

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: "credentials" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await apiFetch<
        | { step: "totp_setup"; setupToken: string; qrCodeDataUrl: string; secretForManualEntry: string }
        | { step: "totp_code"; challengeToken: string }
        | { step: "signed_in" }
      >("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

      if (result.step === "signed_in") {
        router.replace("/admin");
      } else if (result.step === "totp_setup") {
        setStep({ kind: "totp_setup", ...result });
      } else {
        setStep({ kind: "totp_code", challengeToken: result.challengeToken });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTotpSetupConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (step.kind !== "totp_setup") return;
    setError(null);
    setBusy(true);
    try {
      const result = await apiFetch<{ recoveryCodes: string[] }>("/auth/totp/setup/confirm", {
        method: "POST",
        body: JSON.stringify({ setupToken: step.setupToken, code }),
      });
      setStep({ kind: "recovery_codes", codes: result.recoveryCodes });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTotpCode(e: React.FormEvent) {
    e.preventDefault();
    if (step.kind !== "totp_code") return;
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/auth/login/verify", {
        method: "POST",
        body: JSON.stringify({ challengeToken: step.challengeToken, code }),
      });
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-graphite px-4">
      <div className="w-full max-w-sm">
        <Image
          src="/brand/logo.png"
          alt="Bardahab Mining Corporation"
          width={720}
          height={210}
          className="mx-auto h-16 w-auto"
        />

        <div className="mt-8 rounded-sm border border-gold/20 bg-graphite p-6">
          {error && (
            <p role="alert" className="mb-4 rounded-sm border border-gold/40 p-3 text-sm text-ivory">
              {error}
            </p>
          )}

          {step.kind === "credentials" && (
            <form onSubmit={handleCredentials} className="space-y-4 text-ivory">
              <h1 className="font-heading text-xl text-gold">Staff Sign In</h1>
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
              <div>
                <label htmlFor="password" className="block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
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
                {busy ? "Signing in…" : "Continue"}
              </button>
              <p className="text-center text-sm">
                <Link href="/admin/reset" className="underline">
                  Forgot your password?
                </Link>
              </p>
            </form>
          )}

          {step.kind === "totp_setup" && (
            <form onSubmit={handleTotpSetupConfirm} className="space-y-4 text-ivory">
              <h1 className="font-heading text-xl text-gold">Set Up Your Authenticator App</h1>
              <p className="text-sm">
                Scan this code with an authenticator app (such as Google Authenticator or Authy), then
                enter the 6-digit code it shows.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={step.qrCodeDataUrl}
                alt="Authenticator app QR code"
                width={180}
                height={180}
                className="mx-auto rounded-sm bg-ivory p-2"
              />
              <p className="break-all text-center text-xs text-ivory/70">
                Can&apos;t scan it? Enter manually: {step.secretForManualEntry}
              </p>
              <div>
                <label htmlFor="setup-code" className="block text-sm font-medium">
                  6-digit code
                </label>
                <input
                  id="setup-code"
                  inputMode="numeric"
                  pattern="\d{6}"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-center tracking-widest text-ivory"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite disabled:opacity-60"
              >
                {busy ? "Confirming…" : "Activate"}
              </button>
            </form>
          )}

          {step.kind === "totp_code" && (
            <form onSubmit={handleTotpCode} className="space-y-4 text-ivory">
              <h1 className="font-heading text-xl text-gold">Enter Your Code</h1>
              <p className="text-sm">Open your authenticator app and enter the current 6-digit code.</p>
              <div>
                <label htmlFor="code" className="block text-sm font-medium">
                  6-digit code
                </label>
                <input
                  id="code"
                  inputMode="numeric"
                  pattern="\d{6}"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-center tracking-widest text-ivory"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite disabled:opacity-60"
              >
                {busy ? "Verifying…" : "Sign In"}
              </button>
            </form>
          )}

          {step.kind === "recovery_codes" && (
            <div className="space-y-4 text-ivory">
              <h1 className="font-heading text-xl text-gold">Save Your Recovery Codes</h1>
              <p className="text-sm">
                If you lose your authenticator app, use one of these single-use codes to sign in. Save
                them somewhere safe — they are shown only once.
              </p>
              <ul className="grid grid-cols-2 gap-2 rounded-sm border border-gold/30 p-3 font-mono text-sm">
                {step.codes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => router.replace("/admin")}
                className="w-full rounded-sm bg-gold px-4 py-2 font-medium text-graphite"
              >
                I&apos;ve saved them — continue
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
