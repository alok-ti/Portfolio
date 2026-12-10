"use client";

import { useEffect, useRef, useState } from "react";

interface ScrambleTextProps {
  text: string;
  className?: string;
  /** Delay before the decode starts (ms). */
  delay?: number;
}

const SCRAMBLE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789@#$%&<>/\\{}[]";
const FRAME_MS = 34;
const FRAMES = 16;

/**
 * ScrambleText — decode/reveal VFX: the string churns through random
 * glyphs and settles left-to-right, like a terminal decoding the text.
 *
 * Hydration-safe: the first render (SSR and client) shows the final text;
 * the scramble only runs after mount, and settles back to `text`.
 */
export function ScrambleText({ text, className, delay = 0 }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const textRef = useRef(text);
  textRef.current = text;

  useEffect(() => {
    const finalText = textRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    let frame = 0;
    let interval = 0;
    const timeout = window.setTimeout(() => {
      interval = window.setInterval(() => {
        frame += 1;
        const progress = frame / FRAMES;
        const revealed = Math.floor(finalText.length * progress);
        setDisplay(
          finalText
            .split("")
            .map((character, index) => {
              if (character === " ") return " ";
              if (index < revealed) return character;
              return SCRAMBLE_CHARS[
                Math.floor(Math.random() * SCRAMBLE_CHARS.length)
              ] ?? character;
            })
            .join(""),
        );
        if (frame >= FRAMES) {
          window.clearInterval(interval);
          setDisplay(finalText);
        }
      }, FRAME_MS);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [text, delay]);

  return <span className={className}>{display}</span>;
}
