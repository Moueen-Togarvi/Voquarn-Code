"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { trackLead } from "@/lib/pixels";
import { Button } from "@/components/ui/button";
import { ConfettiBurst } from "@/components/ui/confetti-burst";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Mirrors the service titles in `services` (src/lib/site-data.ts). Kept as a
// local list so the contact page does not pull the whole site-data module
// (portfolio, team, testimonials, FAQs) into its client bundle for a few labels.
const categoryOptions = [
  "Game Development",
  "Web Development",
  "App Development",
  "SaaS Applications",
  "Motion Graphics & Video Production",
  "AI & Automation",
  "CRM & Management Systems",
  "Graphic Design",
  "Something else",
];

const MESSAGE_LIMIT = 5000;

const initialState = {
  name: "",
  email: "",
  service: "",
  priority: "",
  subject: "",
  message: "",
  companyWebsite: "",
};

type FieldErrors = Partial<Record<"name" | "email" | "service" | "subject" | "message", string>>;

function validate(form: typeof initialState): FieldErrors {
  const errors: FieldErrors = {};
  if (form.name.trim().length < 2) errors.name = "Enter your full name.";
  // Same shape check the API applies, so users see the problem before the round trip.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!form.service) errors.service = "Pick a category.";
  if (form.subject.trim().length < 3) errors.subject = "Add a short subject.";
  if (form.message.trim().length < 10) errors.message = "Describe the project in a little more detail.";
  return errors;
}

const fieldClass =
  "h-10 rounded-[8px] border border-[var(--line)] bg-[var(--card-bg)] px-3 text-[13px] text-[var(--ink)] shadow-none placeholder:text-[var(--ink-3)] focus-visible:border-[var(--ink)] focus-visible:ring-0";
const invalidClass = "border-red-500/70 focus-visible:border-red-500 focus-visible:ring-red-500/20";
const errorClass = "mt-1 text-[11px] font-semibold text-red-500";
const srLabel = "mb-1.5 block text-[11px] font-medium text-[var(--ink-2)]";

export function ContactForm({ suiteTitle, estimate }: { suiteTitle?: string; estimate?: string | null }) {
  const [form, setForm] = useState(() => suiteTitle ? {
    ...initialState,
    service: "CRM & Management Systems",
    subject: "Demo request for " + suiteTitle,
    message: `Please show me ${suiteTitle} using sample records and send a quote including setup and ongoing support.`,
  } : estimate ? {
    ...initialState,
    subject: "Project estimate",
    message: estimate.slice(0, MESSAGE_LIMIT),
  } : initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  function update<K extends keyof typeof initialState>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    // Clear the field's error as soon as the user starts fixing it.
    setErrors((current) => (current[key as keyof FieldErrors] ? { ...current, [key]: undefined } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("error");
      setFeedback("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    setStatus("loading");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Message failed to send.");

      setStatus("success");
      setFeedback(payload.message || "Inquiry sent.");
      trackLead("inquiry");
      setForm(initialState);
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Message failed to send.");
    }
  }

  return (
    <div className="overflow-hidden">
      {status === "success" ? (
        <div className="py-12">
          {/* Mounted only by this branch, so it fires once per accepted inquiry. */}
          <ConfettiBurst />
          <div className="n-rule mb-8 w-24" />
          <h3 className="text-[clamp(1.8rem,3.4vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.04em]">Inquiry received.</h3>
          <p className="n-body mt-3 max-w-sm text-[var(--ink-2)]">
            {feedback} We will review the details and reply within 24 hours.
          </p>
          <Button
            type="button"
            onClick={() => {
              setStatus("idle");
              setFeedback("");
            }}
            className="mt-5 h-11 rounded-[3px] bg-[var(--ink)] px-5 text-[14px] font-medium text-[var(--ground)] transition-colors hover:bg-[var(--accent-from)]"
          >
            Send another inquiry
          </Button>
        </div>
      ) : (
        <form className="space-y-2.5 pt-3" onSubmit={handleSubmit} noValidate>
          <div className="sr-only" aria-hidden="true">
            <Label htmlFor="contact-company-website">Company website</Label>
            <Input
              id="contact-company-website"
              name="companyWebsite"
              tabIndex={-1}
              autoComplete="off"
              value={form.companyWebsite}
              onChange={(event) => update("companyWebsite", event.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name" className={srLabel}>Name</Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                maxLength={120}
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={`${fieldClass} ${errors.name ? invalidClass : ""}`}
                placeholder="Your name"
              />
              {errors.name ? <p id="contact-name-error" className={errorClass}>{errors.name}</p> : null}
            </div>
            <div>
              <Label htmlFor="contact-email" className={srLabel}>Email</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={`${fieldClass} ${errors.email ? invalidClass : ""}`}
                placeholder="Email address"
              />
              {errors.email ? <p id="contact-email-error" className={errorClass}>{errors.email}</p> : null}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-service" className={srLabel}>Category</Label>
              <Select value={form.service} onValueChange={(service) => update("service", service)}>
                <SelectTrigger
                  id="contact-service"
                  aria-required="true"
                  aria-invalid={Boolean(errors.service)}
                  aria-describedby={errors.service ? "contact-service-error" : undefined}
                  className={`w-full ${fieldClass} ${errors.service ? invalidClass : ""}`}
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {categoryOptions.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.service ? <p id="contact-service-error" className={errorClass}>{errors.service}</p> : null}
            </div>
            <div>
              <Label htmlFor="contact-subject" className={srLabel}>Subject</Label>
              <Input
                id="contact-subject"
                name="subject"
                maxLength={150}
                value={form.subject}
                onChange={(event) => update("subject", event.target.value)}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                className={`${fieldClass} ${errors.subject ? invalidClass : ""}`}
                placeholder="What do you need?"
              />
              {errors.subject ? <p id="contact-subject-error" className={errorClass}>{errors.subject}</p> : null}
            </div>
          </div>

          <div>
            <Label htmlFor="contact-message" className={srLabel}>Project details</Label>
            <Textarea
              id="contact-message"
              name="message"
              rows={3}
              maxLength={MESSAGE_LIMIT}
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              className={`min-h-[72px] resize-y rounded-[8px] border border-[var(--line)] bg-[var(--card-bg)] px-3 py-2.5 text-[13px] text-[var(--ink)] shadow-none placeholder:text-[var(--ink-3)] focus-visible:border-[var(--ink)] focus-visible:ring-0 ${errors.message ? invalidClass : ""}`}
              placeholder="Describe your project — goals, timeline, and budget range."
            />
            {errors.message ? <p id="contact-message-error" className={errorClass}>{errors.message}</p> : null}
          </div>

          <Button
            type="submit"
            disabled={status === "loading"}
            className="h-10 w-full rounded-[8px] bg-[var(--ink)] text-[13px] font-medium text-[var(--ground)] transition-colors duration-500 hover:bg-[var(--accent-from)]"
          >
            {status === "loading" ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {status === "loading" ? "Sending..." : "Send Message"}
          </Button>

          {feedback ? (
            <p aria-live="polite" className={`text-center text-[12px] ${status === "error" ? "text-red-600" : "text-[var(--ink-2)]"}`}>
              {feedback}
            </p>
          ) : null}
        </form>
      )}

    </div>
  );
}
