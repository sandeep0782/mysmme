"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Truck,
  RefreshCcw,
  BadgeCheck,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    title: "Secure Checkout",
    description: "Safe and protected payments",
    icon: ShieldCheck,
  },
  {
    title: "Pan-India Delivery",
    description: "Fashion delivered to your doorstep",
    icon: Truck,
  },
  {
    title: "Easy Returns",
    description: "Simple returns on eligible products",
    icon: RefreshCcw,
  },
  {
    title: "Verified Sellers",
    description: "Shop from reviewed sellers",
    icon: BadgeCheck,
  },
];

export default function TrustBenefits() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Why shop with MYSMME"
      className="relative w-full overflow-hidden border-y border-[#F0E7E7] bg-[#FAF7F5] py-12 sm:py-14 lg:py-16"
    >
      {/* Soft background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-pink-100/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-rose-100/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-9 text-center sm:mb-11">
          <div className="mb-3 flex items-center justify-center gap-2 text-[#FF3F6C]">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              The MYSMME Promise
            </span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-[#42172B] sm:text-3xl">
            Shop With Confidence
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#76636C] sm:text-base">
            Thoughtful shopping, from discovery to delivery.
          </p>
        </div>

        {/* Responsive Cards */}
        <div className="grid grid-cols-1 gap-5 min-[380px]:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                initial={false}
                animate={reduceMotion ? { y: 0 } : { y: [0, -9, 0] }}
                transition={{
                  duration: 3.2,
                  delay: index * 0.35,
                  repeat: reduceMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="h-full"
              >
                <motion.div
                  whileHover={
                    reduceMotion
                      ? undefined
                      : {
                          y: -5,
                          scale: 1.025,
                        }
                  }
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="group relative flex h-full min-w-0 flex-col items-start overflow-hidden rounded-2xl border border-[#F2E8E8] bg-white p-5 shadow-[0_5px_20px_rgba(66,23,43,0.04)] transition-shadow duration-300 hover:shadow-[0_15px_35px_rgba(255,63,108,0.12)] sm:p-6"
                >
                  {/* Top corner decoration */}
                  <div
                    aria-hidden="true"
                    className="absolute right-0 top-0 h-20 w-20 rounded-bl-[80px] bg-[#FFF5F7] transition-colors duration-300 group-hover:bg-[#FFEAF0]"
                  />

                  {/* Icon */}
                  <motion.div
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                            rotate: [0, -5, 5, 0],
                          }
                    }
                    transition={{
                      duration: 4,
                      delay: index * 0.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative z-10 mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F4] text-[#FF3F6C] shadow-sm"
                  >
                    <Icon
                      className="h-7 w-7"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </motion.div>

                  {/* Content */}
                  <div className="relative z-10 flex flex-1 flex-col">
                    <h3 className="text-base font-semibold leading-snug text-[#42172B]">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#76636C]">
                      {benefit.description}
                    </p>
                  </div>

                  {/* Animated bottom accent */}
                  <div className="mt-5 h-[3px] w-10 rounded-full bg-[#FF3F6C] transition-all duration-300 group-hover:w-20" />
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom message */}
        <p className="mt-10 text-center text-xs text-[#8C7B82] sm:text-sm">
          Discover beautiful fashion with the MYSMME shopping experience.
        </p>
      </div>
    </section>
  );
}
