// app/sitemap.ts
import type { MetadataRoute } from "next";

const baseUrl = "https://zoabyfix.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/projects`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/inquiries`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/clients`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/templates`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/templates/login-signup-starter`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/templates/checkout-flow`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/templates/lead-capture-form`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/templates/booking-form`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
