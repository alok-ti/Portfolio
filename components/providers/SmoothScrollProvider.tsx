"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Access the shared lenis instance (null when reduced-motion is on).
 */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Imperative section navigation that works with or without lenis.
 * Falls back to a plain jump under reduced motion.
 */
export function useScrollToSection(): (sectionId: string) => void {
  const lenis = useLenis();

  return useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { offset: -112 });
      } else {
        target.scrollIntoView({ block: "start" });
      }
    },
    [lenis],
  );
}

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
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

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
    setLenisInstance(lenis);

    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        // User enabled reduced motion mid-session: stop inertial scrolling.
        cancelAnimationFrame(frame);
        lenis.destroy();
        setLenisInstance(null);
      }
    };

    motionQuery.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionPreferenceChange);
      cancelAnimationFrame(frame);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  return (
    <LenisContext.Provider value={lenisInstance}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}
