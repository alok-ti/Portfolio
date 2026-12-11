import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { CommandPaletteProvider } from "@/components/navigation/CommandPalette";
import { Navbar } from "@/components/navigation/Navbar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { CursorTrail } from "@/components/effects/CursorTrail";
import SideRails from "@/components/navigation/SideRails";
import { personalInfo } from "@/data/portfolio";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  ),
  title: {
    default: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
    template: `%s — ${personalInfo.name}`,
  },
  description: personalInfo.shortBio,
  applicationName: "Portfolio",
  authors: [{ name: personalInfo.name }],
  creator: personalInfo.name,
  keywords: [
    "Software Engineer",
    "Portfolio",
    "Full-Stack Developer",
    personalInfo.name,
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
    description: personalInfo.shortBio,
    siteName: personalInfo.name,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${personalInfo.name} — portfolio preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
    description: personalInfo.shortBio,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020c1b",
  colorScheme: "dark",
};

/* Structured data — Person + WebSite + WebPage graph (JSON-LD). */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "#person",
      name: personalInfo.name,
      jobTitle: personalInfo.roleHeadline,
      description: personalInfo.shortBio,
      email: personalInfo.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: personalInfo.location,
      },
      sameAs: personalInfo.socials.map((social) => social.url),
    },
    {
      "@type": "WebSite",
      "@id": "#website",
      name: personalInfo.name,
      description: personalInfo.shortBio,
      publisher: { "@id": "#person" },
    },
    {
      "@type": "WebPage",
      name: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
      description: personalInfo.shortBio,
      isPartOf: { "@id": "#website" },
      about: { "@id": "#person" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background font-sans text-ink antialiased">
        {/* Keyboard users: first tab stop jumps straight to content. */}
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {/* Film-grain texture layer — static, pointer-transparent */}
        <div aria-hidden="true" className="grain-overlay" />
        {/* Reading progress bar */}
        <ScrollProgress />
        {/* Cursor glow trail (fine pointers, reduced-motion aware) */}
        <CursorTrail />
        {/* Fixed social/email side rails (award-portfolio signature) */}
        <SideRails />
        {/* Structured data (JSON-LD) for search engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SmoothScrollProvider>
          <ToastProvider>
            <CommandPaletteProvider>
              <Navbar />
              {children}
            </CommandPaletteProvider>
          </ToastProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
