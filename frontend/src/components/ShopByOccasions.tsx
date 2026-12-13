"use client";

import { useGetProductsQuery } from "@/store/api/productApi";
import SareeCard from "@/components/sarees/SareeCard";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface Product {
  _id: string;
  slug?: string;
  occasion?: string;
  createdAt?: string;
  [key: string]: any;
}

const ShopByOccasion = () => {
  // ============================================================
  // STATE
  // ============================================================

  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  const [selectedOccasion, setSelectedOccasion] = useState<string>("All");

  // ============================================================
  // PRODUCT API
  // ============================================================

  const { data, isLoading } = useGetProductsQuery({});

  const products = useMemo<Product[]>(() => {
    return [...(data?.data ?? [])].sort(
      (a: Product, b: Product) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime(),
    );
  }, [data]);

  // ============================================================
  // GET OCCASIONS
  // ============================================================

  const occasions = useMemo(() => {
    const names = new Set<string>();

    products.forEach((product) => {
      if (typeof product.occasion !== "string") return;

      const occasion = product.occasion.trim();

      if (occasion) {
        names.add(occasion);
      }
    });

    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [products]);

  // ============================================================
  // FILTER PRODUCTS BY OCCASION
  // ============================================================

  const filteredProducts = useMemo(() => {
    if (selectedOccasion === "All") {
      return products.filter(
        (product) =>
          typeof product.occasion === "string" && product.occasion.trim(),
      );
    }

    return products.filter(
      (product) => product.occasion?.trim() === selectedOccasion,
    );
  }, [products, selectedOccasion]);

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

  const totalSlides = Math.ceil(filteredProducts.length / itemsPerSlide);

  const activeSlide =
    totalSlides > 0 ? Math.min(currentSlide, totalSlides - 1) : 0;

  const visibleProducts = filteredProducts.slice(
    activeSlide * itemsPerSlide,
    (activeSlide + 1) * itemsPerSlide,
  );

  // ============================================================
  // RESET CAROUSEL ON FILTER CHANGE
  // ============================================================

  const changeOccasion = (occasion: string) => {
    setSelectedOccasion(occasion);
    setCurrentSlide(0);
  };

  // ============================================================
  // AUTOMATIC CAROUSEL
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
  // NAVIGATION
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
  // RENDER
  // ============================================================

  return (
    <section
      aria-label="Shop sarees by occasion"
      className="w-full bg-red-100 pt-2 pb-2 sm:pt-3 sm:pb-3 lg:pt-4 lg:pb-4"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADING */}

        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C21D25]">
              Shop By Occasion
            </p>

            <h2 className="font-serif text-2xl font-bold text-[#481126] sm:text-3xl lg:text-4xl">
              A Saree for Every Celebration
            </h2>
          </div>

          <Link
            href={
              selectedOccasion === "All"
                ? "/sarees"
                : `/sarees?occasion=${encodeURIComponent(selectedOccasion)}`
            }
            className="shrink-0 border-b border-[#481126] pb-1 text-xs font-semibold text-[#481126] transition-colors hover:text-[#FF3F6C] sm:text-sm"
          >
            View all sarees
          </Link>
        </div>

        {/* OCCASION FILTERS */}

        {!isLoading && occasions.length > 0 && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {["All", ...occasions].map((occasion) => (
              <button
                key={occasion}
                type="button"
                onClick={() => changeOccasion(occasion)}
                aria-pressed={selectedOccasion === occasion}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  selectedOccasion === occasion
                    ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                    : "border-[#EADBD2] bg-white text-[#481126] hover:border-[#FF3F6C]"
                }`}
              >
                {occasion}
              </button>
            ))}
          </div>
        )}

        {/* LOADING */}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({
              length: itemsPerSlide,
            }).map((_, index) => (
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
        ) : filteredProducts.length === 0 ? (
          <div className="py-8 text-center text-gray-500">
            No sarees available for this occasion.
          </div>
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
            {/* EXACT SAREES PAGE CARD COMPONENT */}

            <div
              key={`${selectedOccasion}-${activeSlide}`}
              className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5"
            >
              {visibleProducts.map((product) => (
                <div key={product._id || product.slug} className="min-w-0">
                  <SareeCard saree={product} />
                </div>
              ))}
            </div>

            {/* CAROUSEL NAVIGATION */}

            {totalSlides > 1 && (
              <div className="mt-3 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous sarees"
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
                  aria-label="Next sarees"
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
};

export default ShopByOccasion;
