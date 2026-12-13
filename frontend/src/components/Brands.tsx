"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Crown, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useGetAllBrandsQuery } from "@/store/api/brandApi";

const AUTO_ROTATE_MS = 5500;

export default function Brandss() {
  const { data: brands = [], isLoading, isError } = useGetAllBrandsQuery();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  // ============================================================
  // FEATURED BRANDS
  // ============================================================

  const featuredBrands = useMemo(
    () => brands.filter((brand) => brand.isActive && brand.isFeatured),
    [brands],
  );

  // ============================================================
  // RESPONSIVE CARD COUNT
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
  // CAROUSEL
  // ============================================================

  const totalSlides = Math.ceil(featuredBrands.length / itemsPerSlide);

  const activeSlide =
    totalSlides > 0 ? Math.min(currentSlide, totalSlides - 1) : 0;

  const visibleBrands = featuredBrands.slice(
    activeSlide * itemsPerSlide,
    (activeSlide + 1) * itemsPerSlide,
  );

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % totalSlides);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [totalSlides, isPaused]);

  const nextSlide = () => {
    if (totalSlides <= 1) return;

    setCurrentSlide((previous) => (previous + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (totalSlides <= 1) return;

    setCurrentSlide((previous) => (previous - 1 + totalSlides) % totalSlides);
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      aria-labelledby="featured-brands-heading"
      className="w-full bg-[#FCFAF9] pt-2 pb-3 sm:pt-3 sm:pb-4 lg:pt-4 lg:pb-5"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADING */}

        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C21D25]">
              Featured Brands
            </p>

            <h2
              id="featured-brands-heading"
              className="font-serif text-2xl font-bold text-[#481126] sm:text-3xl lg:text-4xl"
            >
              Discover Saree Brands
            </h2>
          </div>

          <Link
            href="/brands"
            className="shrink-0 border-b border-[#481126] pb-1 text-xs font-semibold text-[#481126] transition-colors hover:text-[#FF3F6C] sm:text-sm"
          >
            View all brands
          </Link>
        </div>

        {/* LOADING */}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({
              length: itemsPerSlide,
            }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl bg-white"
              >
                <div className="aspect-[4/3] bg-gray-100" />

                <div className="space-y-2 p-3">
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-1/2 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Unable to load featured brands.
          </p>
        ) : featuredBrands.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Featured brands coming soon.
          </p>
        ) : (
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
            {/* BRAND CARDS */}

            <div
              key={activeSlide}
              className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5"
            >
              {visibleBrands.map((brand) => (
                <article
                  key={brand._id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-[#F2E8E8] bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg"
                >
                  <Link
                    href={`/brands/${brand.slug}`}
                    className="block"
                    aria-label={`Explore ${brand.name}`}
                  >
                    {/* BRAND IMAGE */}

                    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF8F9] to-[#F9EEEE]">
                      {/* FEATURED BADGE */}

                      <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[9px] font-semibold text-[#FF3F6C] shadow-sm">
                        <Crown className="h-3 w-3" />
                        Featured
                      </span>

                      <div className="relative h-[70%] w-[80%] transition-transform duration-300 group-hover:scale-105">
                        <Image
                          src={brand.logo || "/images/placeholder-brand.jpg"}
                          alt={`${brand.name} logo`}
                          fill
                          sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 22vw, 45vw"
                          className="object-contain p-3"
                        />
                      </div>
                    </div>

                    {/* BRAND INFORMATION */}

                    <div className="p-3">
                      <h3 className="truncate text-sm font-semibold text-[#481126] sm:text-base">
                        {brand.name}
                      </h3>

                      <p className="mt-1 line-clamp-2 min-h-[32px] text-xs leading-4 text-gray-500">
                        {brand.description ||
                          `Discover sarees from ${brand.name}.`}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2">
                        <span className="text-xs font-semibold text-[#FF3F6C]">
                          Explore Brand
                        </span>

                        <ArrowRight className="h-4 w-4 text-[#FF3F6C] transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {/* CAROUSEL NAVIGATION */}

            {totalSlides > 1 && (
              <div className="mt-3 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous brands"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] shadow-sm transition-all hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="text-[#FF3F6C]">{activeSlide + 1}</span>

                  <span className="text-gray-400">/</span>

                  <span className="text-[#481126]">{totalSlides}</span>
                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next brands"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] shadow-sm transition-all hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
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
}
