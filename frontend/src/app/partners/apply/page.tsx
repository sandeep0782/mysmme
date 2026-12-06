import type { Metadata } from "next";
import { Suspense } from "react";
import PartnerApplicationForm from "./PartnerApplicationForm";

export const metadata: Metadata = {
  title: "Become a Partner | MYSMME",
  description:
    "Apply to partner with MYSMME. Explore creator, technology, strategic and seller growth partnerships.",
  alternates: {
    canonical: "/partners/apply",
  },
};

export default function PartnerApplyPage() {
  return (
    <main className="min-h-screen bg-[#faf8f7]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-5 py-20">
            Loading application form...
          </div>
        }
      >
        <PartnerApplicationForm />
      </Suspense>
    </main>
  );
}
