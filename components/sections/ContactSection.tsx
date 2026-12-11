"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Loader2,
  Send,
} from "lucide-react";

import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { useToast } from "@/components/ui/Toast";
import { copyToClipboard } from "@/lib/clipboard";
import { personalInfo } from "@/data/portfolio";

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

interface FormState {
  name: string;
  email: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

type FormStatus = "idle" | "submitting" | "sent";

const EMPTY_FORM: FormState = { name: "", email: "", message: "" };

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) {
    errors.name = "Please enter your name.";
  }
  if (!form.email.trim()) {
    errors.email = "Please enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!form.message.trim()) {
    errors.message = "Please enter a message.";
  }
  return errors;
}

/**
 * ContactSection — high-impact closing section + minimal footer.
 *
 * Left column: one-click email copy (toast + icon morph), availability
 * note, and social buttons with subtle scale/lift hover states. Right
 * column: an accessible contact form with client-side validation, a
 * loading spinner state, and an animated confirmation view on submit.
 *
 * Submissions are simulated client-side so the flow is fully usable
 * today — connect `handleSubmit` to your form endpoint (Formspree, or a
 * Next.js Route Handler) when you deploy.
 */
export default function ContactSection() {
  const { showToast } = useToast();
  const lenis = useLenis();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [isEmailCopied, setIsEmailCopied] = useState(false);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const copyEmail = async () => {
    const copied = await copyToClipboard(personalInfo.email);
    if (copied) {
      showToast("Email copied to clipboard", "success");
      setIsEmailCopied(true);
      window.setTimeout(() => setIsEmailCopied(false), 2000);
    } else {
      showToast("Could not copy email", "error");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setStatus("submitting");
    // Simulated send — swap for a real endpoint call when deploying.
    window.setTimeout(() => {
      setStatus("sent");
    }, 900);
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setStatus("idle");
  };

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 pb-24 pt-24"
      >
        {/* Closing headline — numbered editorial style */}
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="h-px flex-1 bg-hairline-hover" />
          <h2
            id="contact-title"
            className="flex shrink-0 items-center gap-2.5 text-2xl font-bold tracking-tight text-ink md:text-3xl"
          >
            <span className="font-mono text-xl text-accent md:text-2xl">05.</span>
            Get In Touch
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-hairline-hover" />
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Let&apos;s build something resilient.
        </p>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
          Have a role, a project, or a hard problem worth solving? My inbox is
          open.
        </p>

        {/* Two-column layout */}
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {/* Left column: email copy + availability + socials */}
          <div className="flex flex-col gap-4">
            <div className="rounded-[12px] border border-hairline bg-surface p-6">
              <p className="metric text-[10px] uppercase tracking-[0.14em] text-muted">
                Direct email
              </p>
              <p className="metric mt-2 break-all text-lg text-ink">
                {personalInfo.email}
              </p>
              <button
                type="button"
                onClick={copyEmail}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-medium text-accent transition-colors duration-[300ms] ease-ui hover:border-accent hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isEmailCopied ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={SPRING}
                      className="flex items-center gap-2"
                    >
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 text-emerald-400"
                      />
                      Copied
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={SPRING}
                      className="flex items-center gap-2"
                    >
                      <Copy aria-hidden="true" className="h-4 w-4" />
                      Copy email
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Availability note */}
              <div className="mt-6 flex items-center gap-2.5 rounded-[10px] border border-hairline bg-elevated/60 px-4 py-3">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-sm text-muted">
                  {personalInfo.availabilityStatus}
                </p>
              </div>
            </div>

            {/* Social buttons — subtle scale/lift hover */}
            <div className="rounded-[12px] border border-hairline bg-surface p-6">
              <p className="metric text-[10px] uppercase tracking-[0.14em] text-muted">
                Elsewhere
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {personalInfo.socials.map((social) => (
                  <li key={social.platform}>
                    <motion.a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-elevated/60 px-4 py-2 text-sm text-ink/85 transition-colors duration-[300ms] ease-ui hover:border-accent/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING}
                    >
                      {social.label}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-accent"
                      />
                    </motion.a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right column: contact form */}
          <div className="rounded-[12px] border border-hairline bg-surface p-6">
            <AnimatePresence mode="wait" initial={false}>
              {status === "sent" ? (
                /* Animated confirmation view */
                <motion.div
                  key="confirmation"
                  className="flex min-h-[380px] flex-col items-center justify-center text-center"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={SPRING}
                >
                  <motion.span
                    className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ ...SPRING, delay: 0.1 }}
                  >
                    <Check
                      aria-hidden="true"
                      className="h-6 w-6 text-emerald-400"
                    />
                  </motion.span>
                  <h3 className="mt-4 text-lg font-semibold text-ink">
                    Message sent
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                    Thanks for reaching out — I&apos;ll get back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-sm text-ink transition-colors duration-[300ms] ease-ui hover:border-hairline-hover hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                /* Form */
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="metric text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      className={`mt-1.5 w-full rounded-[10px] border bg-elevated/60 px-4 py-3 text-sm text-ink transition-colors duration-[150ms] ease-micro placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent ${
                        errors.name ? "border-red-400/60" : "border-hairline"
                      }`}
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="metric text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      className={`mt-1.5 w-full rounded-[10px] border bg-elevated/60 px-4 py-3 text-sm text-ink transition-colors duration-[150ms] ease-micro placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent ${
                        errors.email ? "border-red-400/60" : "border-hairline"
                      }`}
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="metric text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={(event) =>
                        updateField("message", event.target.value)
                      }
                      aria-invalid={errors.message ? true : undefined}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      className={`mt-1.5 w-full resize-y rounded-[10px] border bg-elevated/60 px-4 py-3 text-sm text-ink transition-colors duration-[150ms] ease-micro placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent ${
                        errors.message ? "border-red-400/60" : "border-hairline"
                      }`}
                      placeholder="What are we building?"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="btn-sheen glow-accent inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-6 py-3 text-sm font-semibold text-white transition-opacity duration-[300ms] ease-ui hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin"
                        />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send aria-hidden="true" className="h-4 w-4" />
                        Send message
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Minimal footer — centered credit */}
      <footer className="border-t border-hairline">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 py-10 text-center">
          <p className="font-mono text-xs tracking-wider text-muted">
            Designed &amp; built by{" "}
            <span className="text-ink">{personalInfo.name}</span>
            {" · "}
            <span suppressHydrationWarning>{new Date().getFullYear()}</span>
          </p>
          <p className="font-mono text-[11px] tracking-wider text-muted">
            Next.js · TypeScript · Tailwind · Motion
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="font-mono inline-flex items-center gap-1.5 rounded-full border border-hairline px-4 py-2 text-xs text-muted transition-colors duration-[300ms] ease-ui hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Back to top ↑
          </button>
        </div>
      </footer>
    </>
  );
}
