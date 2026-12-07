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

const SITE_NAME = "SisterLearn";
const SITE_TITLE = "SisterLearn | Grade 9 Video Learning Portal";
const SITE_DESCRIPTION =
  "Grade 9 YouTube video learning platform organized by subject, chapter, and lesson with Khmer & English support, progress tracking, materials, and assignments.";

/** Absolute base for og:image and other share URLs. */
function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

// og:image and twitter:image come from app/opengraph-image.png and
// app/twitter-image.png (1200×630); Next.js adds those tags automatically.
export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "SisterLearn",
    "Grade 9",
    "video lessons",
    "Cambodia",
    "Khmer",
    "online learning",
    "e-learning",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
    alternateLocale: ["km_KH"],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#471979",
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
