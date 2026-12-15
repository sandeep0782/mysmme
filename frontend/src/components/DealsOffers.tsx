"use client";

import { useGetProductsQuery } from "@/store/api/productApi";
import SareeCard from "@/components/sarees/SareeCard";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface SareeProduct {
  _id: string;
  title: string;
  slug: string;
  brand?: string | { name?: string };
  color?: string;
  price?: number;
  finalPrice?: number;
  mrp?: number;
  images?: string[];
  createdAt?: string;
}

const DealsOffers = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const { data, isLoading } = useGetProductsQuery({});

  const deals = useMemo(() => {
    const products: SareeProduct[] = data?.data ?? [];

    return products
      .filter((product) => {
        const sellingPrice = product.finalPrice ?? product.price ?? 0;

        return (
          product.mrp != null &&
          product.mrp > 0 &&
          sellingPrice > 0 &&
          sellingPrice < product.mrp
        );
      })
      .sort((a, b) => {
        const priceA = a.finalPrice ?? a.price ?? 0;
        const priceB = b.finalPrice ?? b.price ?? 0;

        const discountA = ((a.mrp! - priceA) / a.mrp!) * 100;

        const discountB = ((b.mrp! - priceB) / b.mrp!) * 100;

        return discountB - discountA;
      });
  }, [data]);

  useEffect(() => {
    const updateItems = () => {
      const width = window.innerWidth;

      if (width >= 1280) setItemsPerSlide(5);
      else if (width >= 1024) setItemsPerSlide(4);
      else if (width >= 640) setItemsPerSlide(2);
      else setItemsPerSlide(1);
    };

    updateItems();
    window.addEventListener("resize", updateItems);

    return () => window.removeEventListener("resize", updateItems);
  }, []);

  const totalSlides = Math.ceil(deals.length / itemsPerSlide);

  const activeSlide =
    totalSlides > 0 ? Math.min(currentSlide, totalSlides - 1) : 0;

  const visibleDeals = deals.slice(
    activeSlide * itemsPerSlide,
    (activeSlide + 1) * itemsPerSlide,
  );

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % totalSlides);
    }, 5500);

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

  return (
    <section
      aria-label="Deals and offers at MYSMME"
      className="w-full bg-white py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C21D25]">
              Special Offers
            </p>

            <h2 className="font-serif text-2xl font-bold text-[#481126] sm:text-3xl lg:text-4xl">
              Deals &amp; Offers
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Discover great prices on your favourite styles
            </p>
          </div>

          <Link
            href="/deals"
            className="shrink-0 border-b border-[#481126] pb-1 text-xs font-semibold text-[#481126] transition-colors duration-300 hover:text-[#FF3F6C] sm:text-sm"
          >
            View All Deals
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: itemsPerSlide }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-100" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : deals.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            New deals are coming soon.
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
            <div
              key={activeSlide}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
            >
              {visibleDeals.map((product) => (
                <div key={product._id || product.slug} className="min-w-0">
                  <SareeCard saree={product} />
                </div>
              ))}
            </div>

            {totalSlides > 1 && (
              <div className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous deals"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] transition-all hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="text-[#FF3F6C]">{activeSlide + 1}</span>
                  <span className="text-gray-300">/</span>
                  <span className="text-[#481126]">{totalSlides}</span>
                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next deals"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] transition-all hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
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

export default DealsOffers;
