"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCreatePartnerApplicationMutation } from "@/store/api/partnerApplicationApi";
import type { PartnershipType } from "@/store/api/partnerApplicationApi";
const types = [
  { value: "creator", label: "Creator / Influencer" },
  { value: "technology", label: "Technology Partner" },
  { value: "strategic", label: "Strategic Partner" },
  { value: "seller-growth", label: "Seller Growth Partner" },
  { value: "marketing", label: "Marketing Partner" },
  { value: "logistics", label: "Logistics Partner" },
  { value: "other", label: "Other Partnership" },
];

const fieldClass =
  "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100";

export default function PartnerApplicationForm() {
  const params = useSearchParams();
  const requestedType = params.get("type") ?? "";
  const defaultType = types.some((t) => t.value === requestedType)
    ? requestedType
    : "";

  const [typeOverride, setTypeOverride] = useState<string | null>(null);
  const selectedType = typeOverride ?? defaultType;

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [createPartnerApplication, { isLoading }] =
    useCreatePartnerApplicationMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError("");

    const formData = new FormData(event.currentTarget);

    const payload = {
      fullName: String(formData.get("fullName") ?? "").trim(),
      company: String(formData.get("company") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      mobile: String(formData.get("mobile") ?? "").trim(),
      website: String(formData.get("website") ?? "").trim(),
      partnershipType: selectedType as PartnershipType,
      message: String(formData.get("message") ?? "").trim(),
      agreed: formData.get("agreed") === "on",
    };

    try {
      const response = await createPartnerApplication(payload).unwrap();

      if (!response.success) {
        throw new Error(response.message || "Submission failed.");
      }

      setSuccess(true);
    } catch (err: unknown) {
      console.error("Partner application failed:", err);

      let message = "Unable to submit application. Please try again.";

      if (typeof err === "object" && err !== null) {
        if ("data" in err) {
          const data = err.data;

          if (
            typeof data === "object" &&
            data !== null &&
            "message" in data &&
            typeof data.message === "string"
          ) {
            message = data.message;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }
      }

      setError(message);
    }
  }

  if (success) {
    return (
      <section className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="rounded-2xl border bg-white p-10 shadow-sm">
          <div className="text-5xl">✓</div>
          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Application Received!
          </h1>
          <p className="mt-4 text-gray-600">
            Thank you for your interest in partnering with MYSMME. Our team will
            review your proposal.
          </p>
          <Link
            href="/partners"
            className="mt-8 inline-block rounded-xl bg-rose-600 px-6 py-3 font-semibold text-white"
          >
            Back to Partnerships
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="bg-gradient-to-br from-rose-50 via-white to-orange-50 px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/partners"
            className="text-sm font-semibold text-rose-600"
          >
            ← Back to Partnerships
          </Link>
          <h1 className="mt-8 text-4xl font-extrabold text-gray-950">
            Become a MYSMME Partner
          </h1>
          <p className="mt-4 text-gray-600">
            Tell us about your business and how we can collaborate to grow
            India's saree ecosystem.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <h2 className="mb-8 text-2xl font-bold text-gray-900">
            Partnership Application
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name *" name="fullName" required />
              <Field label="Company / Organisation" name="company" />
              <Field
                label="Email Address *"
                name="email"
                type="email"
                required
              />
              <Field
                label="Mobile Number *"
                name="mobile"
                type="tel"
                pattern="[6-9][0-9]{9}"
                required
              />
            </div>

            <Field
              label="Website / Social Profile"
              name="website"
              type="url"
              placeholder="https://example.com"
            />

            <div>
              <label
                htmlFor="partnershipType"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Partnership Type *
              </label>
              <select
                id="partnershipType"
                required
                value={selectedType}
                onChange={(e) => setTypeOverride(e.target.value)}
                className={fieldClass}
              >
                <option value="">Select partnership type</option>
                {types.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Partnership Proposal *
              </label>
              <textarea
                id="message"
                name="message"
                rows={6}
                required
                minLength={20}
                maxLength={3000}
                className={fieldClass}
                placeholder="Describe your partnership proposal..."
              />
            </div>

            <label className="flex items-start gap-3 text-sm text-gray-600">
              <input
                name="agreed"
                type="checkbox"
                required
                className="mt-1 accent-rose-600"
              />
              <span>
                I agree to be contacted about this application and acknowledge
                the{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-rose-600 underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-rose-600 px-6 py-4 font-bold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {isLoading ? "Submitting..." : "Submit Partnership Application"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  pattern,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  pattern?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        pattern={pattern}
        placeholder={placeholder}
        maxLength={name === "website" ? 300 : name === "company" ? 150 : 254}
        className={fieldClass}
      />
    </div>
  );
}
