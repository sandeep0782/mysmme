
"use client";

import { cloudinaryImage } from "@/lib/cloudinary";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";

// ============================================================
// COMPONENT
// ============================================================

const CategorySlider = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const animationRef = useRef<number | null>(null);
  const positionRef = useRef(0);
  const directionRef = useRef(-1);
  const isPausedRef = useRef(false);
  const lastFrameRef = useRef<number | null>(null);

  const [canScroll, setCanScroll] = useState(false);

  const speed = 30; // pixels per second

  const {
    data: categories = [],
    isLoading,
    isError,
  } = useGetAllCategoriesQuery();

  // ============================================================
  // MEASURE SCROLLABLE WIDTH
  // ============================================================

  useEffect(() => {
    if (isLoading || isError) return;

    const updateMeasurements = () => {
      const container = containerRef.current;
      const track = trackRef.current;

      if (!container || !track) return;

      const maxMovement = Math.max(
        0,
        track.scrollWidth - container.clientWidth
      );

      setCanScroll(maxMovement > 1);

      positionRef.current = Math.max(
        -maxMovement,
        Math.min(0, positionRef.current)
      );

      track.style.transform = `translate3d(${positionRef.current}px, 0, 0)`;
    };

    updateMeasurements();

    const observer = new ResizeObserver(
      updateMeasurements
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    if (trackRef.current) {
      observer.observe(trackRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [categories, isLoading, isError]);

  // ============================================================
  // RESET SLIDER WHEN CATEGORIES CHANGE
  // ============================================================

  useEffect(() => {
    positionRef.current = 0;
    directionRef.current = -1;
    lastFrameRef.current = null;

    if (trackRef.current) {
      trackRef.current.style.transform =
        "translate3d(0, 0, 0)";
    }
  }, [categories]);

  // ============================================================
  // AUTOMATIC SLIDER
  // ============================================================

  useEffect(() => {
    const animate = (timestamp: number) => {
      const container = containerRef.current;
      const track = trackRef.current;

      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }

      const delta = Math.min(
        (timestamp - lastFrameRef.current) / 1000,
        0.05
      );

      lastFrameRef.current = timestamp;

      if (
        container &&
        track &&
        !isPausedRef.current
      ) {
        const maxMovement = Math.max(
          0,
          track.scrollWidth - container.clientWidth
        );

        if (maxMovement > 0) {
          positionRef.current +=
            speed * delta * directionRef.current;

          if (positionRef.current <= -maxMovement) {
            positionRef.current = -maxMovement;
            directionRef.current = 1;
          }

          if (positionRef.current >= 0) {
            positionRef.current = 0;
            directionRef.current = -1;
          }

          track.style.transform = `translate3d(${positionRef.current}px, 0, 0)`;
        }
      }

      animationRef.current =
        requestAnimationFrame(animate);
    };

    animationRef.current =
      requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // ============================================================
  // MANUAL NAVIGATION
  // ============================================================

  const moveSlider = (direction: number) => {
    const container = containerRef.current;
    const track = trackRef.current;

    if (!container || !track) return;

    const maxMovement = Math.max(
      0,
      track.scrollWidth - container.clientWidth
    );

    const distance = Math.min(
      container.clientWidth * 0.7,
      450
    );

    positionRef.current = Math.max(
      -maxMovement,
      Math.min(
        0,
        positionRef.current + direction * distance
      )
    );

    directionRef.current = direction;

    track.style.transform = `translate3d(${positionRef.current}px, 0, 0)`;
  };

  // ============================================================
  // HOVER / FOCUS HANDLERS
  // ============================================================

  const pauseSlider = () => {
    isPausedRef.current = true;
  };

  const resumeSlider = () => {
    isPausedRef.current = false;
    lastFrameRef.current = null;
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="w-full bg-white pt-2 pb-3 sm:pt-3 sm:pb-4 lg:pt-4 lg:pb-5"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">

        {/* ======================================================
            SECTION HEADING
        ====================================================== */}

        <header className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C21D25]">
              Explore Sarees
            </p>

            <h2
              id="shop-by-category-heading"
              className="font-serif text-2xl font-bold text-[#481126] sm:text-3xl lg:text-4xl"
            >
              Shop Sarees by Category
            </h2>
          </div>

          <Link
            href="/category"
            className="shrink-0 border-b border-[#481126] pb-1 text-xs font-semibold text-[#481126] transition-colors duration-300 hover:text-[#FF3F6C] sm:text-sm"
          >
            View all categories
          </Link>
        </header>

        {/* ======================================================
            LOADING SKELETON
        ====================================================== */}

        {isLoading && (
          <div className="flex gap-4 overflow-hidden sm:gap-5 lg:gap-6">
            {Array.from({ length: 8 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="w-28 shrink-0 animate-pulse sm:w-32 lg:w-36"
                >
                  <div className="mx-auto aspect-square w-full rounded-full bg-gray-100" />

                  <div className="mx-auto mt-3 h-4 w-3/4 rounded bg-gray-100" />
                </div>
              )
            )}
          </div>
        )}

        {/* ======================================================
            ERROR STATE
        ====================================================== */}

        {isError && (
          <p className="py-6 text-center text-sm text-gray-500">
            Unable to load saree categories right now.
          </p>
        )}

        {/* ======================================================
            EMPTY STATE
        ====================================================== */}

        {!isLoading &&
          !isError &&
          categories.length === 0 && (
            <p className="py-6 text-center text-sm text-gray-500">
              No saree categories are currently available.
            </p>
          )}

        {/* ======================================================
            CATEGORY SLIDER
        ====================================================== */}

        {!isLoading &&
          !isError &&
          categories.length > 0 && (
            <div
              onMouseEnter={pauseSlider}
              onMouseLeave={resumeSlider}
              onFocusCapture={pauseSlider}
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                ) {
                  resumeSlider();
                }
              }}
            >

              {/* VIEWPORT */}

              <div
                ref={containerRef}
                className="relative w-full overflow-hidden"
              >
                {/* SLIDING TRACK */}

                <div
                  ref={trackRef}
                  className="flex w-max items-start gap-4 sm:gap-5 lg:gap-6"
                  style={{
                    willChange: "transform",
                  }}
                >
                  {categories.map((category) => {
                    const categoryName =
                      category.name?.trim() || "Saree";

                    const categoryUrl =
                      `/category/${encodeURIComponent(
                        category.slug
                      )}`;

                    return (
                      <Link
                        key={category._id}
                        href={categoryUrl}
                        title={`Shop ${categoryName} sarees`}
                        aria-label={`Shop ${categoryName} sarees`}
                        className="group block w-28 shrink-0 text-center sm:w-32 lg:w-36"
                      >
                        {/* CIRCULAR IMAGE */}

                        <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full border-[3px] border-[#F7E7E9] bg-gray-50 shadow-sm transition-all duration-300 group-hover:border-[#FF3F6C] group-hover:shadow-lg">
                          {category.image ? (
                            <Image
                              src={cloudinaryImage(
                                category.image,
                                320,
                                320
                              )}
                              alt={`${categoryName} saree collection`}
                              fill
                              sizes="(min-width: 1024px) 144px, (min-width: 640px) 128px, 112px"
                              loading="lazy"
                              className="object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                              Saree
                            </div>
                          )}
                        </div>

                        {/* CATEGORY NAME */}

                        <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-[#481126] transition-colors duration-300 group-hover:text-[#FF3F6C] sm:text-base">
                          {categoryName}
                        </h3>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* ==================================================
                  CAROUSEL NAVIGATION
              ================================================== */}

              {canScroll && (
                <div className="mt-3 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={() => moveSlider(1)}
                    aria-label="Previous categories"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] shadow-sm transition-all duration-300 hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveSlider(-1)}
                    aria-label="Next categories"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EADBD2] bg-white text-[#481126] shadow-sm transition-all duration-300 hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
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

export default CategorySlider;
