import type { Metadata } from "next";
import localFont from "next/font/local";
import { getSettings, siteOrigin } from "@/lib/site";
import "./globals.css";

const display = localFont({ src: "../public/fonts/space-grotesk.woff2", weight: "400 700", display: "swap", variable: "--font-display" });
const inter = localFont({ src: "../public/fonts/inter.woff2", weight: "400 700", display: "swap", variable: "--font-inter" });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const origin = siteOrigin();
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: settings.seo_title,
    description: settings.seo_description,
    icons: { icon: settings.favicon || "/icons/temporary-symbol.svg" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${inter.variable}`}>
    <body>{children}</body>
  </html>;
}
