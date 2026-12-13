"use client";

import { useGetProductsQuery } from "@/store/api/productApi";
import SareeCard from "@/components/sarees/SareeCard";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const NewSarees = () => {
  // ============================================================
  // STATE
  // ============================================================

  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  // ============================================================
  // EXISTING MYSMME PRODUCT API
  // ============================================================

  const { data, isLoading } = useGetProductsQuery({});

  // ============================================================
  // SORT PRODUCTS - NEWEST FIRST
  // ============================================================

  const sarees = useMemo(() => {
    const products = data?.data ?? [];

    return [...products].sort(
      (a: any, b: any) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime(),
    );
  }, [data]);

  // ============================================================
  // RESPONSIVE ITEMS PER SLIDE
  // ============================================================

  useEffect(() => {
    const updateItems = () => {
      const width = window.innerWidth;

      if (width >= 1280) {
        setItemsPerSlide(5);
      } else if (width >= 1024) {
        setItemsPerSlide(4);
      } else {
        setItemsPerSlide(2);
      }
    };

    updateItems();

    window.addEventListener("resize", updateItems);

    return () => {
      window.removeEventListener("resize", updateItems);
    };
  }, []);

  // ============================================================
  // CAROUSEL CALCULATIONS
  // ============================================================

  const totalSlides = Math.ceil(sarees.length / itemsPerSlide);

  const activeSlide =
    totalSlides > 0 ? Math.min(currentSlide, totalSlides - 1) : 0;

  // ============================================================
  // AUTO SLIDE EVERY 5.5 SECONDS
  // ============================================================

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % totalSlides);
    }, 5500);

    return () => {
      window.clearInterval(timer);
    };
  }, [totalSlides, isPaused]);

  // ============================================================
  // PREVIOUS / NEXT
  // ============================================================

  const nextSlide = () => {
    if (totalSlides <= 1) return;

    setCurrentSlide((previous) => (previous + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (totalSlides <= 1) return;

    setCurrentSlide((previous) => (previous - 1 + totalSlides) % totalSlides);
  };

  // ============================================================
  // VISIBLE PRODUCTS
  // ============================================================

  const visibleSarees = sarees.slice(
    activeSlide * itemsPerSlide,
    (activeSlide + 1) * itemsPerSlide,
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      aria-label="New arrivals at MYSMME"
      className="w-full bg-red-100 py-1 sm:py-14 lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* ======================================================
            SECTION HEADING
        ====================================================== */}

        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C21D25]">
              New Arrivals
            </p>

            <h2 className="font-serif text-2xl font-bold text-[#481126] sm:text-3xl lg:text-4xl">
              Fresh on MYSMME
            </h2>
          </div>

          <Link
            href="/sarees"
            className="shrink-0 border-b border-[#481126] pb-1 text-xs font-semibold text-[#481126] transition-colors duration-300 hover:text-[#FF3F6C] sm:text-sm"
          >
            View all sarees
          </Link>
        </div>

        {/* ======================================================
            LOADING SKELETON
        ====================================================== */}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden bg-white"
              >
                <div className="aspect-[3/4] bg-gray-100" />

                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : sarees.length === 0 ? (
          /* ====================================================
              EMPTY STATE
          ==================================================== */

          <div className="py-16 text-center text-gray-500">
            New arrivals are coming soon.
          </div>
        ) : (
          /* ====================================================
              CAROUSEL
          ==================================================== */

          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setIsPaused(false);
              }
            }}
          >
            {/* ==================================================
                PRODUCT GRID - SAME AS SAREES PAGE
            ================================================== */}

            <div
              key={activeSlide}
              className="
                grid
                grid-cols-2
                gap-4
                lg:grid-cols-4
                xl:grid-cols-5
              "
            >
              {visibleSarees.map((saree: any) => (
                <div key={saree._id} className="min-w-0">
                  <SareeCard saree={saree} />
                </div>
              ))}
            </div>

            {/* ==================================================
                CAROUSEL NAVIGATION
            ================================================== */}

            {totalSlides > 1 && (
              <div className="mt-3 flex items-center justify-center gap-5">
                {/* Previous */}
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous sarees"
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#EADBD2]
                    bg-white
                    text-[#481126]
                    shadow-sm
                    transition-all
                    duration-300
                    hover:border-[#FF3F6C]
                    hover:bg-[#FF3F6C]
                    hover:text-white
                  "
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                {/* Slide Counter */}
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="text-[#FF3F6C]">{activeSlide + 1}</span>

                  <span className="text-gray-300">/</span>

                  <span className="text-[#481126]">{totalSlides}</span>
                </div>

                {/* Next */}
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next sarees"
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#EADBD2]
                    bg-white
                    text-[#481126]
                    shadow-sm
                    transition-all
                    duration-300
                    hover:border-[#FF3F6C]
                    hover:bg-[#FF3F6C]
                    hover:text-white
                  "
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default NewSarees;
