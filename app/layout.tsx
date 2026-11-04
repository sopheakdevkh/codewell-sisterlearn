import type { Metadata, Viewport } from "next";
import { Battambang, Geist, Playfair_Display } from "next/font/google";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
});

const battambang = Battambang({
  variable: "--font-battambang",
  subsets: ["khmer", "latin"],
  weight: ["100", "300", "400", "700"],
});

export const metadata: Metadata = {
  title: "WMAD Donate Portal | Empowering 1st Generation Students",
  description:
    "Support vocational training and higher education for Cambodian first-generation students through WMAD in direct partnership with PSE (Pour un Sourire d'Enfant).",
  metadataBase: new URL("https://donate.wmad.org"),
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "WMAD Donate Portal | Empowering 1st Generation Students",
    description:
      "100% of contributions directly support vocational education and student sponsorships in Cambodia via PSE (Pour un Sourire d'Enfant).",
    url: "https://donate.wmad.org",
    siteName: "WMAD Donate",
    images: [
      {
        url: "/images/auth-bg.jpg",
        width: 1200,
        height: 630,
        alt: "WMAD Donate Portal - Support 1st Generation Students",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WMAD Donate Portal | Empowering 1st Generation Students",
    description:
      "100% of contributions directly support vocational education and student sponsorships in Cambodia via PSE (Pour un Sourire d'Enfant).",
    images: ["/images/auth-bg.jpg"],
  },
  other: {
    title: "WMAD Donate Portal | Empowering 1st Generation Students",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B3B24",
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${playfair.variable} ${battambang.variable} h-full w-full max-w-full overflow-x-hidden antialiased`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full w-full max-w-full min-w-0 flex-col overflow-x-hidden font-[family-name:var(--font-geist-sans)]"
      >
        <AppProviders>
          <div className="w-full min-w-0 max-w-full overflow-x-hidden">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}
