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
 * The src is prefixed with the deploy basePath manually because
 * `next/image` + `unoptimized` does not apply it on string sources.
 */
export default function Avatar({ size = 180, className = "" }: AvatarProps) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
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
          src={`${base}/avatar.png`}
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
