"use client";

import { useDispatch, useSelector } from "react-redux";
import { toggleLoginDialog } from "@/store/slice/userSlice";
import type { RootState } from "@/store/store";
const isLoggedIn = useSelector((state: RootState) => state.user.isLoggedIn);
const OFFER =
  "🎁 NEW USER OFFER — GET 20% OFF ON YOUR FIRST ORDER — SIGN UP NOW. Use FIRST20 Coupon ✨";

export default function OfferStripe() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state: RootState) => state.user.isLoggedIn);

  const handleOfferClick = () => {
    dispatch(toggleLoginDialog());
  };

  if (isLoggedIn) {
    return null;
  }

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
              <button
                key={item}
                type="button"
                onClick={handleOfferClick}
                tabIndex={copy === 1 ? -1 : 0}
                className="mx-6 cursor-pointer whitespace-nowrap text-xs font-bold tracking-wide text-white hover:underline sm:mx-12 sm:text-sm"
              >
                {OFFER}
              </button>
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
