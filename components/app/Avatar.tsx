"use client";

import Image from "next/image";
import { personalInfo } from "@/data/portfolio";

interface AvatarProps {
  /** Render size in px (hero: 180, compact bar: 44). */
  size?: number;
  className?: string;
}

/**
 * Avatar — hero memoji with soft circular glow pedestal (skill: friendly
 * human anchor). Replace `public/avatar.png` with a custom memoji PNG.
 * `unoptimized` because the site is a static export.
 */
export default function Avatar({ size = 180, className = "" }: AvatarProps) {
  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        aria-hidden="true"
        className="avatar-glow absolute -inset-3 rounded-full"
      />
      <div className="relative h-full w-full overflow-hidden rounded-full border border-hairline bg-elevated shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
        <Image
          src="/avatar.png"
          alt={`${personalInfo.name} — avatar`}
          width={size}
          height={size}
          unoptimized
          className="h-full w-full object-cover"
          priority
        />
      </div>
    </div>
  );
}
