import type { Metadata } from "next";
import CookiesPageClient from "./CookiesPageClient";

export const metadata: Metadata = {
  title: "Cookie Policy & Preferences",

  description:
    "Learn how MYSMME uses cookies, manages your preferences, and handles analytics and marketing cookies on our saree marketplace.",

  alternates: {
    canonical: "https://mysmme.com/cookies",
  },

  openGraph: {
    title: "Cookie Policy & Preferences | MYSMME",
    description:
      "Learn how MYSMME uses cookies and how to manage your cookie preferences.",
    url: "https://mysmme.com/cookies",
    type: "website",
  },

  robots: {
    index: false,
    follow: true,
  },
};

export default function Page() {
  return <CookiesPageClient />;
}
