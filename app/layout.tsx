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
  title: "WMAD DONATE | Donation platform for WMAD",
  icons: {
    icon: "/logo.png",
  },
  description: "Donation platform for WMAD",
};

export const viewport: Viewport = {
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
