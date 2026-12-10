"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";

/**
 * SmoothScrollProvider
 *
 * Wraps the app in two global concerns:
 *
 * 1. `lenis` — inertial smooth scrolling. Initialized ONLY when the user
 *    has not requested reduced motion; otherwise native scrolling stays
 *    intact. If the OS setting flips mid-session, lenis is torn down.
 *
 * 2. `<MotionConfig reducedMotion="user">` — every `motion/react` animation
 *    in the tree respects the OS accessibility setting automatically.
 *
 * The easing below is the project's signature curve (easeOutExpo):
 * fast launch, gentle settle — consistent with the design system's
 * motion vocabulary in `app/globals.css`.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Accessibility first: reduced motion => native scroll, no inertia.
    if (motionQuery.matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        // User enabled reduced motion mid-session: stop inertial scrolling.
        cancelAnimationFrame(frame);
        lenis.destroy();
      }
    };

    motionQuery.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionPreferenceChange);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
