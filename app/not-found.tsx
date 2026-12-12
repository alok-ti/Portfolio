import Link from "next/link";

/**
 * NotFound — styled 404 matching the portfolio's calm hero language
 * (skill: blur-reveal entrance, pill controls, single-screen calm).
 */
export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div aria-hidden="true" className="clarity-halo" />
      <p
        className="metric text-xs text-muted"
        style={{ animation: "type-word-in 0.6s var(--ease-signature) both" }}
      >
        ERROR 404
      </p>
      <h1
        className="mt-4 text-4xl font-bold tracking-tight text-ink md:text-5xl"
        style={{ animation: "type-word-in 0.6s var(--ease-signature) 0.1s both" }}
      >
        This page drifted off the canvas.
      </h1>
      <p
        className="mt-4 max-w-md text-base leading-relaxed text-muted"
        style={{ animation: "type-word-in 0.6s var(--ease-signature) 0.2s both" }}
      >
        The link may be broken, or the page may have moved. The good news —
        everything worth exploring lives one click away.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-transform duration-micro hover:scale-[1.02] active:scale-[0.98]"
        style={{ animation: "type-word-in 0.6s var(--ease-signature) 0.3s both" }}
      >
        Back to the portfolio
      </Link>
    </main>
  );
}
