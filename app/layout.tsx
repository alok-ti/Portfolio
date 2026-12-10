import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { CommandPaletteProvider } from "@/components/navigation/CommandPalette";
import { Navbar } from "@/components/navigation/Navbar";
import { personalInfo } from "@/data/portfolio";

export const metadata: Metadata = {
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
  openGraph: {
    type: "website",
    locale: "en_US",
    title: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
    description: personalInfo.shortBio,
    siteName: personalInfo.name,
  },
  twitter: {
    card: "summary",
    title: `${personalInfo.name} — ${personalInfo.roleHeadline}`,
    description: personalInfo.shortBio,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090b",
  colorScheme: "dark",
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
