"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useLang, useT } from "../i18n";
import type { AreaOfInterest } from "@bardahab/shared";
import { AREA_LABELS, AREAS_OF_INTEREST, inquirySchema, pageText, type PageContentValues } from "@bardahab/shared";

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

export function InquiryForm({ content }: { content?: PageContentValues }) {
  const text = pageText("contact", content);
  const searchParams = useSearchParams();
  const t = useT();
  const lang = useLang();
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
    message: presetCategory ? `${t("Regarding")}: ${presetCategory}\n\n` : "",
    consent: false,
    website: "",
  }));
  // A desk button on the same page changes the address: follow it, keep what was typed.
  const [seenArea, setSeenArea] = useState(presetArea);
  if (presetArea !== seenArea) {
    setSeenArea(presetArea);
    if (isAreaOfInterest(presetArea)) setValues((prev) => ({ ...prev, area: presetArea }));
  }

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
        // The schema's own messages are English only.
        fieldErrors[key] = lang === "so" && t(issue.message) === issue.message ? t("Please check this field.") : t(issue.message);
      }
      if (!values.consent) {
        fieldErrors.consent = t("Please accept the Privacy Policy to continue.");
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
      <div id="inquiry" className="scroll-mt-24 border border-graphite/15 border-t-4 border-t-gold bg-white p-6 text-graphite shadow-lg shadow-graphite/5 sm:p-8 text-center">
        <h2 className="font-heading text-2xl font-semibold text-graphite sm:text-3xl">{text.text("form.thanksTitle")}</h2>
        <p className="mt-3">
          {t("Your inquiry has been received. Reference")} <strong>{reference}</strong>. {text.text("form.thanksBody")}
        </p>
      </div>
    );
  }

  return (
    <div id="inquiry" className="scroll-mt-24 border border-graphite/15 border-t-4 border-t-gold bg-white p-6 text-graphite shadow-lg shadow-graphite/5 sm:p-8">
        <h2 className="font-heading text-2xl font-semibold text-graphite sm:text-3xl">{text.text("form.title")}</h2>

        {status === "error" && (
          <p role="alert" className="mt-4 rounded-sm border-2 border-graphite p-3">
            {t("We could not reach the server. Your details are still here — please try again, or email us directly at the desk shown in the footer.")}
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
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

          <Field label={t("Full name")} error={errors.fullName} htmlFor="fullName">
            <input
              id="fullName"
              name="fullName"
              required
              minLength={2}
              maxLength={100}
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              className="w-full rounded-sm border border-graphite/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-graphite"
            />
          </Field>

          <Field label={t("Company name (optional)")} htmlFor="company">
            <input
              id="company"
              name="company"
              maxLength={150}
              value={values.company}
              onChange={(e) => update("company", e.target.value)}
              className="w-full rounded-sm border border-graphite/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-graphite"
            />
          </Field>

          <Field
            label={t("Email address")}
            error={errors.email ?? errors.contact}
            htmlFor="email"
            hint={t("Provide an email address or a phone number.")}
          >
            <input
              id="email"
              name="email"
              type="email"
              maxLength={254}
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-sm border border-graphite/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-graphite"
            />
          </Field>

          <Field label={t("Phone number")} error={errors.phone} htmlFor="phone">
            <input
              id="phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-sm border border-graphite/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-graphite"
            />
          </Field>

          <fieldset className="sm:col-span-2">
            <legend className="font-medium">{t("Area of interest")}</legend>
            <div className="mt-1 grid gap-3 sm:grid-cols-2">
              {AREAS_OF_INTEREST.map((area) => (
                <label
                  key={area}
                  className="flex cursor-pointer items-center gap-3 rounded-sm border border-graphite/30 p-3 text-sm font-medium has-checked:border-graphite has-checked:bg-gold/10"
                >
                  <input
                    type="radio"
                    name="area"
                    value={area}
                    checked={values.area === area}
                    onChange={() => update("area", area)}
                    className="accent-graphite"
                  />
                  {t(AREA_LABELS[area])}
                </label>
              ))}
            </div>
            {errors.area && <ErrorText>{errors.area}</ErrorText>}
          </fieldset>

          <Field label={t("Message")} error={errors.message} htmlFor="message" wide>
            <textarea
              id="message"
              name="message"
              required
              minLength={MESSAGE_MIN}
              maxLength={MESSAGE_MAX}
              rows={5}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              className="w-full rounded-sm border border-graphite/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-graphite"
            />
            <p className="mt-1 text-right text-sm text-graphite/80">
              {values.message.length}/{MESSAGE_MAX}
            </p>
          </Field>

          <p className="text-sm text-graphite/80 sm:col-span-2">
            {text.text("form.notice")}
          </p>

          <div className="sm:col-span-2">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                required
                checked={values.consent}
                onChange={(e) => update("consent", e.target.checked)}
                className="mt-1 accent-graphite"
              />
              <span>
                {t("I have read and agree to the")}{" "}
                <a href="/privacy" className="underline">
                  {t("Privacy Policy")}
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
            className="inline-flex items-center justify-center rounded-sm bg-gold px-8 py-3 font-medium text-graphite transition hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
          >
            {t(status === "submitting" ? "Sending…" : "Submit")}
          </button>
        </form>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  wide,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    // Inputs line up along the bottom of a row, even when one field has a hint.
    <div className={`flex flex-col justify-end ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={htmlFor} className="block font-medium">
        {label}
      </label>
      {hint && <p className="text-sm text-graphite/80">{hint}</p>}
      {children}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  );
}

/** BRD-06: an icon and text, so an error never depends on color alone. */
function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-1 flex items-center gap-2 text-sm font-medium text-graphite">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 1.5 15 14H1L8 1.5Z M8 6v3.5 M8 11.5v.5" />
      </svg>
      {children}
    </p>
  );
}
