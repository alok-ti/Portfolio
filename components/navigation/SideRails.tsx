"use client";

import { personalInfo, type SocialPlatform } from "@/data/portfolio";

const BADGES: Record<SocialPlatform, string> = {
  GitHub: "GH",
  LinkedIn: "in",
  X: "X",
};

/**
 * SideRails — fixed social/email rails (award-portfolio signature detail).
 *
 * Left: vertical social links + trailing hairline. Right: vertical email
 * (writing-mode) + trailing hairline. Desktop only (`lg:`), decorative for
 * screen readers since the real links live in the navbar, drawer and contact
 * section — marked `aria-hidden` with tab stops removed to avoid duplicates.
 */
export default function SideRails() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      {/* Left rail — socials */}
      <div className="fixed bottom-0 left-6 z-30 hidden flex-col items-center gap-5 lg:flex">
        {personalInfo.socials.map((social) => (
          <a
            key={social.platform}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            title={social.label}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-hairline font-mono text-[11px] font-medium text-muted transition-colors duration-micro hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
          >
            {BADGES[social.platform]}
          </a>
        ))}
        <span className="h-24 w-px bg-hairline" />
      </div>

      {/* Right rail — vertical email */}
      <div className="fixed right-6 bottom-0 z-30 hidden flex-col items-center gap-5 lg:flex">
        <a
          href={`mailto:${personalInfo.email}`}
          tabIndex={-1}
          className="pointer-events-auto font-mono text-xs tracking-[0.22em] text-muted transition-colors duration-micro hover:-translate-y-0.5 hover:text-accent [writing-mode:vertical-rl]"
        >
          {personalInfo.email}
        </a>
        <span className="h-24 w-px bg-hairline" />
      </div>
    </div>
  );
}
