"use client";

import Link from "next/link";

const OFFER =
  "🎁 NEW USER OFFER — GET 20% OFF ON YOUR FIRST ORDER — SIGN UP NOW. Use FIRST20 Coupon ✨";

export default function OfferStripe() {
  return (
    <div
      className="relative w-full overflow-hidden bg-[#FF3F6C] py-2.5 text-white sm:py-3"
      aria-label="New customer signup offer"
    >
      <div className="offer-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center"
            aria-hidden={copy === 1}
          >
            {[0, 1, 2].map((item) => (
              <Link
                key={item}
                href="/register"
                tabIndex={copy === 1 ? -1 : 0}
                className="mx-6 whitespace-nowrap text-xs font-bold tracking-wide hover:underline sm:mx-12 sm:text-sm"
              >
                {OFFER}
              </Link>
            ))}
          </div>
        ))}
      </div>

      <style jsx>{`
        .offer-track {
          animation: offer-scroll 35s linear infinite;
        }

        .offer-track:hover,
        .offer-track:focus-within {
          animation-play-state: paused;
        }

        @keyframes offer-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .offer-track {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
