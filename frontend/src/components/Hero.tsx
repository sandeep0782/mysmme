"use client";

import { useGetPublicHeroBannersQuery } from "@/store/api/heroBannerApi";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDE_INTERVAL = 8000;
const HERO_HEIGHT = "h-[360px] sm:h-[480px] lg:h-[620px]";

const safeInternalLink = (value?: string): string => {
  if (!value || !/^\/(?!\/)[^\s\\]*$/.test(value)) return "/sarees";
  return value;
};

const Hero = () => {
  const {
    data: bannersResponse,
    isLoading,
    isError,
  } = useGetPublicHeroBannersQuery();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const isPaused = manualPaused || hoverPaused || focusPaused;

  // Old banners have no bannerType, so they remain dynamic.
  const slides = [...(bannersResponse?.data ?? [])]
    .filter(
      (banner) =>
        banner.isActive !== false &&
        typeof banner.image === "string" &&
        banner.image.trim().length > 0 &&
        (banner.bannerType === "imageOnly" ||
          (typeof banner.title === "string" && banner.title.trim().length > 0)),
    )
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? currentSlide % totalSlides : 0;
  const slide = slides[safeIndex];
  const imageOnly = slide?.bannerType === "imageOnly";

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % totalSlides);
    }, SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const goToNext = () => {
    if (totalSlides > 1)
      setCurrentSlide((previous) => (previous + 1) % totalSlides);
  };

  const goToPrevious = () => {
    if (totalSlides > 1)
      setCurrentSlide((previous) => (previous - 1 + totalSlides) % totalSlides);
  };

  const goToSlide = (index: number) => {
    if (index >= 0 && index < totalSlides) setCurrentSlide(index);
  };

  if (isLoading && !bannersResponse) {
    return (
      <div
        className={`${HERO_HEIGHT} w-full animate-pulse bg-slate-100`}
        aria-label="Loading featured banners"
      />
    );
  }

  if (isError || !slide) return null;

  return (
    <section
      className={`relative w-full overflow-hidden ${HERO_HEIGHT}`}
      aria-roledescription="carousel"
      aria-label="Featured sarees"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
    >
      {imageOnly ? (
        // Same height as dynamic banner; no gradient or brightness filters.
        // Fill the same fixed-height area as dynamic banners on every screen size.
        <Link
          href={safeInternalLink(slide.bannerLink)}
          className="absolute inset-0 z-0 block bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
          aria-label={slide.title?.trim() || "Shop featured collection"}
        >
          <Image
            src={slide.image}
            alt={slide.title?.trim() || "MYSMME promotional banner"}
            fill
            priority={safeIndex === 0}
            fetchPriority={safeIndex === 0 ? "high" : "auto"}
            sizes="100vw"
            className="object-cover object-center"
          />
        </Link>
      ) : (
        <>
          <div className="absolute inset-0">
            <Image
              src={slide.image}
              alt={slide.title || "MYSMME saree collection"}
              fill
              priority={safeIndex === 0}
              fetchPriority={safeIndex === 0 ? "high" : "auto"}
              sizes="100vw"
              className="object-cover object-center brightness-110 saturate-110"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent"
              aria-hidden="true"
            />
          </div>

          <div
            className="relative z-10 flex h-full items-center justify-center px-12 pb-12 pt-8 text-center text-white sm:px-14 sm:pb-10 lg:px-6 lg:pb-0 lg:pt-0"
            role="group"
            aria-roledescription="slide"
            aria-label={`${safeIndex + 1} of ${totalSlides}`}
          >
            <div className="max-w-3xl">
              {slide.eyebrow && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] sm:mb-4 sm:text-sm sm:tracking-[0.3em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {slide.eyebrow}
                </p>
              )}
              <h2 className="mt-2 text-xl font-semibold sm:mt-4 sm:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] md:text-3xl">
                {slide.title}
              </h2>
              {slide.description && (
                <p className="mt-3 line-clamp-3 text-sm sm:mt-5 sm:text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] md:text-xl">
                  {slide.description}
                </p>
              )}
              <div className="mt-5 flex flex-wrap justify-center gap-2 sm:mt-8 sm:gap-4">
                {slide.primaryButtonText && (
                  <Link
                    href={safeInternalLink(slide.primaryButtonLink)}
                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold sm:px-7 sm:py-3 sm:text-base text-gray-900 shadow-lg transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white"
                  >
                    {slide.primaryButtonText}
                  </Link>
                )}
                {slide.secondaryButtonText && (
                  <Link
                    href={safeInternalLink(slide.secondaryButtonLink)}
                    className="rounded-full border border-white bg-black/20 px-4 py-2 text-sm font-semibold sm:px-7 sm:py-3 sm:text-base text-white shadow-lg backdrop-blur-[2px] transition-colors hover:bg-white hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                  >
                    {slide.secondaryButtonText}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 z-20 flex h-8 w-8 sm:left-4 sm:h-11 sm:w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 z-20 flex h-8 w-8 sm:right-4 sm:h-11 sm:w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span aria-hidden="true">›</span>
          </button>
          <button
            type="button"
            onClick={() => setManualPaused((previous) => !previous)}
            aria-label={manualPaused ? "Play carousel" : "Pause carousel"}
            aria-pressed={manualPaused}
            className="absolute bottom-3 right-3 z-20 flex h-8 w-8 sm:bottom-5 sm:right-5 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span aria-hidden="true">{manualPaused ? "▶" : "Ⅱ"}</span>
          </button>
          <div
            className="absolute bottom-4 left-1/2 z-20 flex sm:bottom-6 -translate-x-1/2 gap-2"
            role="group"
            aria-label="Choose a slide"
          >
            {slides.map((item, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={item._id ?? item.image}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-current={isActive ? "true" : undefined}
                  aria-label={`Go to slide ${index + 1}: ${item.title || "Promotional banner"}`}
                  className={`h-3 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white ${
                    isActive
                      ? "w-8 bg-white"
                      : "w-3 bg-white/50 hover:bg-white/80"
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};

export default Hero;
