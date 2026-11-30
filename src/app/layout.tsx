import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import InstallAppPrompt from "@/components/pwa/InstallAppPrompt";
import PwaRegister from "@/components/pwa/PwaRegister";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "E-Presensi Tempat Les | Dashboard Admin",
  description: "Sistem Presensi dan Manajemen Kehadiran Tempat Les / Bimbel",
  applicationName: "E-Presensi",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "E-Presensi",
    statusBarStyle: "default",
  },
  other: {
    // Next emits the standardized `mobile-web-app-capable` meta; iOS still
    // looks for the legacy `apple-` prefixed variant to launch standalone.
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <PwaRegister />
        <InstallAppPrompt />
      </body>
    </html>
  );
}
