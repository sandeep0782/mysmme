import type { Metadata } from "next";
import { Suspense } from "react";
import DealsPageClient from "./DealsPageClient";

export const metadata: Metadata = {
  title: "Deals & Offers | Saree Discounts Online | MYSMME",
  description:
    "Discover great prices on your favourite styles at MYSMME. Shop sarees under ₹999, special discounts and the latest fashion deals.",
  alternates: {
    canonical: "/deals",
  },
  openGraph: {
    title: "Deals & Offers | MYSMME",
    description: "Discover great prices on your favourite styles.",
    url: "https://mysmme.com/deals",
    type: "website",
  },
};

export default function DealsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <DealsPageClient />
    </Suspense>
  );
}
