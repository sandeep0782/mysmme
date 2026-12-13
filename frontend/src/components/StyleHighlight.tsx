"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export default function StyleHighlight() {
  return (
    <section
      aria-label="Discover the MYSMME saree collection"
      className="relative flex min-h-[280px] w-full items-center overflow-hidden bg-[#481126] text-white sm:min-h-[300px] lg:min-h-[320px]"
    >
      {/* BACKGROUND DECORATIONS */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[350px] w-[350px] rounded-full bg-[#FF3F6C]/20 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-[300px] w-[300px] rounded-full bg-rose-300/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF3F6C]/10 blur-3xl"
      />

      {/* CONTENT */}

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-center justify-center px-5 py-8 text-center sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        {/* LABEL */}

        <div className="mb-3 flex items-center justify-center gap-2 text-[#FFB4C7]">
          <Sparkles className="h-4 w-4" />

          <span className="text-[11px] font-bold uppercase tracking-[0.22em] sm:text-xs">
            The MYSMME Edit
          </span>
        </div>

        {/* HEADING */}

        <h2 className="max-w-5xl font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          Every Drape,
          <span className="block text-[#FF8DAA]">A New Story.</span>
        </h2>

        {/* DESCRIPTION */}

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F4DCE4] sm:text-base">
          From everyday elegance to unforgettable celebrations, discover sarees
          that reflect your unique style.
        </p>

        {/* CTA */}

        <Link
          href="/sarees"
          className="group mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF3F6C] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#E82E5B] hover:shadow-xl sm:px-8"
        >
          Explore Collection
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
