"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { AreaOfInterest } from "@bardahab/shared";
import { AREA_LABELS, AREAS_OF_INTEREST, inquirySchema } from "@bardahab/shared";
import { Container } from "../ui/Container";

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 3000;

type FormState = {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  area: AreaOfInterest;
  message: string;
  consent: boolean;
  // INQ-10 honeypot: a real visitor never sees or fills this field.
  website: string;
};

function isAreaOfInterest(value: string | null): value is AreaOfInterest {
  return (AREAS_OF_INTEREST as readonly string[]).includes(value ?? "");
}

export function InquiryForm() {
  const searchParams = useSearchParams();
  const presetArea = searchParams.get("area");
  const presetCategory = searchParams.get("category");

  const submissionId = useRef(crypto.randomUUID());
  const startedAt = useRef(Date.now());
  const [values, setValues] = useState<FormState>(() => ({
    fullName: "",
    company: "",
    email: "",
    phone: "",
    area: isAreaOfInterest(presetArea) ? presetArea : "general",
    message: presetCategory ? `Regarding: ${presetCategory}\n\n` : "",
    consent: false,
    website: "",
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [reference, setReference] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = inquirySchema.safeParse({
      submissionId: submissionId.current,
      startedAt: startedAt.current,
      ...values,
      consent: values.consent ? true : undefined,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] ? String(issue.path[0]) : "form";
        fieldErrors[key] = issue.message;
      }
      if (!values.consent) {
        fieldErrors.consent = "Please accept the Privacy Policy to continue.";
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setStatus("submitting");
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      if (!response.ok) throw new Error("submit_failed");
      const body = (await response.json()) as { reference: string };
      setReference(body.reference);
      setStatus("success");
    } catch {
      // INQ-03: keep everything the visitor typed after an error or lost connection.
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <section id="inquiry" className="scroll-mt-24 bg-graphite py-12">
        <Container className="max-w-xl text-center">
          <h2 className="font-heading text-2xl font-semibold text-gold">Thank you</h2>
          <p className="mt-3 text-ivory">
            Your inquiry has been received. Reference <strong>{reference}</strong>. We aim to reply
            within two business days.
          </p>
        </Container>
      </section>
    );
  }

  return (
    <section id="inquiry" className="scroll-mt-24 bg-graphite py-12">
      <Container className="max-w-xl">
        <h2 className="font-heading text-2xl font-semibold text-gold">Send an Inquiry</h2>

        {status === "error" && (
          <p role="alert" className="mt-4 rounded-sm border border-gold/40 p-3 text-ivory">
            We could not reach the server. Your details are still here — please try again, or email
            us directly at the desk shown in the footer.
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5 text-ivory">
          {/* INQ-10 honeypot — hidden from sighted and screen-reader users, never from a bot's form parser. */}
          <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>

          <Field label="Full name" error={errors.fullName} htmlFor="fullName">
            <input
              id="fullName"
              name="fullName"
              required
              minLength={2}
              maxLength={100}
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            />
          </Field>

          <Field label="Company name (optional)" htmlFor="company">
            <input
              id="company"
              name="company"
              maxLength={150}
              value={values.company}
              onChange={(e) => update("company", e.target.value)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            />
          </Field>

          <Field
            label="Email address"
            error={errors.email ?? errors.contact}
            htmlFor="email"
            hint="Provide an email address or a phone number."
          >
            <input
              id="email"
              name="email"
              type="email"
              maxLength={254}
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            />
          </Field>

          <Field label="Phone number" error={errors.phone} htmlFor="phone">
            <input
              id="phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            />
          </Field>

          <Field label="Area of interest" error={errors.area} htmlFor="area">
            <select
              id="area"
              name="area"
              required
              value={values.area}
              onChange={(e) => update("area", e.target.value as AreaOfInterest)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            >
              {AREAS_OF_INTEREST.map((area) => (
                <option key={area} value={area}>
                  {AREA_LABELS[area]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Message" error={errors.message} htmlFor="message">
            <textarea
              id="message"
              name="message"
              required
              minLength={MESSAGE_MIN}
              maxLength={MESSAGE_MAX}
              rows={5}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              className="w-full rounded-sm border border-gold/40 bg-graphite px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            />
            <p className="mt-1 text-right text-sm text-ivory/60">
              {values.message.length}/{MESSAGE_MAX}
            </p>
          </Field>

          <p className="text-sm text-ivory/70">
            Please do not send identity documents or bank details through this form.
          </p>

          <div>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                required
                checked={values.consent}
                onChange={(e) => update("consent", e.target.checked)}
                className="mt-1"
              />
              <span>
                I have read and agree to the{" "}
                <a href="/privacy" className="underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>
            {errors.consent && (
              <ErrorText>{errors.consent}</ErrorText>
            )}
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex items-center justify-center rounded-sm bg-gold px-6 py-3 font-medium text-graphite transition hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
          >
            {status === "submitting" ? "Sending…" : "Submit"}
          </button>
        </form>
      </Container>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block font-medium">
        {label}
      </label>
      {hint && <p className="text-sm text-ivory/60">{hint}</p>}
      {children}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  );
}

/** BRD-06: an icon and text, so an error never depends on color alone. */
function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-1 flex items-center gap-2 text-sm text-gold">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 1.5 15 14H1L8 1.5Z M8 6v3.5 M8 11.5v.5" />
      </svg>
      {children}
    </p>
  );
}
