import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ZoabyFix — Websites and digital templates",
    template: "%s | ZoabyFix",
  },
  description: "Custom web development and ready-made login pages, forms, and payment templates.",
  applicationName: "ZoabyFix",
  keywords: [
    "ZoabyFix",
    "custom websites",
    "web development",
    "login templates",
    "signup templates",
    "payment interfaces",
    "digital templates",
  ],
  authors: [{ name: "ZoabyFix" }],
  creator: "ZoabyFix",
  publisher: "ZoabyFix",
  openGraph: {
    type: "website",
    siteName: "ZoabyFix",
    title: "ZoabyFix — Websites and digital templates",
    description: "Custom web development and ready-made login pages, forms, and payment templates.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZoabyFix — Websites and digital templates",
    description: "Custom web development and ready-made login pages, forms, and payment templates.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
