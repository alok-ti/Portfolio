"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/**
 * ThemeToggle — light/dark switch. Applies `.dark-theme` on <html>,
 * persists to localStorage, and fires the `portfolio-theme` event so
 * the fluid canvas can flip its background tint. SSR-safe (icon only
 * after mount to avoid hydration mismatch).
 */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark-theme"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark-theme", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // localStorage unavailable — theme still applies for this session.
    }
    window.dispatchEvent(new Event("portfolio-theme"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-glass text-muted backdrop-blur-[16px] transition-all duration-micro hover:scale-105 hover:text-ink active:scale-95"
    >
      {mounted ? (
        dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className="h-4 w-4" />
      )}
    </button>
  );
}
