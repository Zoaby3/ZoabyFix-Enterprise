import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZoabyFix — Websites and digital templates",
  description: "Custom web development and ready-made login pages, forms, and payment templates.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
