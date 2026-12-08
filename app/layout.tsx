import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ZoabyFix — Websites and digital templates",
    template: "%s | ZoabyFix",
  },
  description: "Custom web development and ready-made login pages, forms, and payment templates.",
  applicationName: "ZoabyFix",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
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
    images: [
      {
        url: "https://zoabyfix.vercel.app/logo.png",
        width: 1024,
        height: 1024,
        alt: "ZoabyFix logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZoabyFix — Websites and digital templates",
    description: "Custom web development and ready-made login pages, forms, and payment templates.",
    images: ["https://zoabyfix.vercel.app/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "google974664dc0c89dcfc",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
