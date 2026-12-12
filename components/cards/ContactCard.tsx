"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useState } from "react";
import { personalInfo } from "@/data/portfolio";
import { copyToClipboard } from "@/lib/clipboard";
import { useToast } from "@/components/ui/Toast";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/**
 * ContactCard — direct links + copyable email (skill: contact card
 * with copyable email). Copying confirms with a toast + check icon.
 */
export default function ContactCard() {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(personalInfo.email);
    if (ok) {
      setCopied(true);
      showToast("Email copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.section
      aria-label="Contact"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.12 }}
      className="card-soft p-6 text-center md:p-8"
    >
      <p className="text-base leading-relaxed text-muted">
        Have a role, a project, or a hard problem worth solving? My inbox is
        open.
      </p>

      <button
        type="button"
        onClick={handleCopy}
        className="pill-soft hover-lift mx-auto mt-5 inline-flex max-w-full items-center gap-2.5 px-5 py-3 text-[15px] font-medium text-ink hover:bg-elevated"
      >
        <span className="metric truncate">{personalInfo.email}</span>
        {copied ? (
          <Check size={15} aria-hidden="true" className="shrink-0 text-accent" />
        ) : (
          <Copy size={15} aria-hidden="true" className="shrink-0 text-muted" />
        )}
      </button>

      {/* Structured contact form — composes a pre-filled email (backend-free) */}
      <form
        className="mx-auto mt-5 w-full max-w-md space-y-2.5 text-left"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get("name") ?? "").trim();
          const from = String(data.get("email") ?? "").trim();
          const body = String(data.get("message") ?? "").trim();
          const subject = encodeURIComponent(`Portfolio enquiry from ${name || "a visitor"}`);
          const content = encodeURIComponent(`${body}\n\n— ${name} (${from})`);
          window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${content}`;
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <input
            name="name"
            required
            placeholder="Your name"
            aria-label="Your name"
            className="pill-soft min-h-[44px] px-4 text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            aria-label="Your email"
            className="pill-soft min-h-[44px] px-4 text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
        <textarea
          name="message"
          required
          rows={3}
          placeholder="What would you like to build together?"
          aria-label="Your message"
          className="w-full resize-none rounded-[18px] border border-hairline bg-glass px-4 py-3 text-sm text-ink placeholder:text-muted backdrop-blur-[16px] focus:outline-none"
        />
        <button
          type="submit"
          className="w-full rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-transform duration-micro hover:scale-[1.02]"
        >
          Compose message
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <a
          href={`mailto:${personalInfo.email}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-transform duration-micro hover:scale-[1.03]"
        >
          Say hello <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        {personalInfo.socials.map((social) => (
          <a
            key={social.platform}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pill-soft hover-lift inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-elevated"
          >
            {social.label} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ))}
      </div>

      <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-medium text-accent">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
        {personalInfo.availabilityStatus}
      </p>
    </motion.section>
  );
}
