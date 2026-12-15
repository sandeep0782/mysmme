"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { useGetProductsQuery } from "@/store/api/productApi";
import SareeCard from "@/components/sarees/SareeCard";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

type Product = {
  _id: string;
  title: string;
  slug: string;
  price?: number;
  finalPrice?: number;
  mrp?: number;
  createdAt?: string;
  [key: string]: any;
};

type DealFilter = "all" | "under999" | "30off" | "50off";

type SortOption = "discount" | "newest" | "price-low" | "price-high";

const PAGE_SIZE = 20;

const filters: {
  label: string;
  value: DealFilter;
}[] = [
  { label: "All Deals", value: "all" },
  { label: "Under ₹999", value: "under999" },
  { label: "30%+ Off", value: "30off" },
  { label: "50%+ Off", value: "50off" },
];

function getDiscount(product: Product) {
  const price = Number(product.price ?? 0);
  const finalPrice = Number(product.finalPrice ?? 0);

  if (
    !Number.isFinite(price) ||
    !Number.isFinite(finalPrice) ||
    price <= 0 ||
    finalPrice <= 0 ||
    finalPrice >= price
  ) {
    return 0;
  }

  return Math.round(((price - finalPrice) / price) * 100);
}

export default function DealsPageClient() {
  const { data, isLoading, isError } = useGetProductsQuery({});

  const [activeFilter, setActiveFilter] = useState<DealFilter>("all");

  const [sortOption, setSortOption] = useState<SortOption>("discount");

  const [currentPage, setCurrentPage] = useState(1);

  const products: Product[] = useMemo(() => {
    return Array.isArray(data?.data) ? (data.data as Product[]) : [];
  }, [data]);

  // Only products with an actual discount
  const allDeals = useMemo(() => {
    return products.filter((product) => getDiscount(product) > 0);
  }, [products]);

  const filteredDeals = useMemo(() => {
    let result = [...allDeals];

    switch (activeFilter) {
      case "under999":
        result = result.filter((product) => {
          const sellingPrice = Number(product.finalPrice ?? 0);

          return (
            Number.isFinite(sellingPrice) &&
            sellingPrice > 0 &&
            sellingPrice <= 999
          );
        });
        break;

      case "30off":
        result = result.filter((product) => getDiscount(product) >= 30);
        break;

      case "50off":
        result = result.filter((product) => getDiscount(product) >= 50);
        break;
    }

    result.sort((a, b) => {
      switch (sortOption) {
        case "newest":
          return (
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
          );

        case "price-low":
          return Number(a.finalPrice ?? 0) - Number(b.finalPrice ?? 0);

        case "price-high":
          return Number(b.finalPrice ?? 0) - Number(a.finalPrice ?? 0);

        case "discount":
        default:
          return getDiscount(b) - getDiscount(a);
      }
    });

    return result;
  }, [allDeals, activeFilter, sortOption]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, sortOption]);

  const totalPages = Math.ceil(filteredDeals.length / PAGE_SIZE);

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const visibleProducts = filteredDeals.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const changePage = (page: number) => {
    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <main className="min-h-screen bg-white">
      {/* BREADCRUMB */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-gray-500"
        >
          <Link href="/" className="hover:text-[#FF3F6C]">
            Home
          </Link>
          <span>/</span>
          <span className="text-gray-900">Deals & Offers</span>
        </nav>
      </div>

      {/* HERO */}
      <section className="border-b border-gray-100 bg-[#FFF5F7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C21D25]">
            MYSMME Special Offers
          </p>

          <h1 className="font-serif text-3xl font-bold text-[#481126] sm:text-4xl lg:text-5xl">
            Deals & Offers
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
            Discover great prices on your favourite styles. Explore beautiful
            sarees and special fashion offers, all in one place.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* FILTERS */}
        <div className="mb-7 flex flex-col gap-5 border-b border-gray-200 pb-6">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                aria-pressed={activeFilter === filter.value}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  activeFilter === filter.value
                    ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              {!isLoading && (
                <>
                  <span className="font-semibold text-gray-900">
                    {filteredDeals.length}
                  </span>{" "}
                  deals found
                </>
              )}
            </p>

            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-gray-500" />

              <label htmlFor="deals-sort" className="text-sm text-gray-600">
                Sort by
              </label>

              <select
                id="deals-sort"
                value={sortOption}
                onChange={(event) =>
                  setSortOption(event.target.value as SortOption)
                }
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-[#FF3F6C]"
              >
                <option value="discount">Biggest Discount</option>
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] rounded-md bg-gray-100" />
                <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!isLoading && isError && (
          <div className="py-20 text-center text-red-600">
            Unable to load deals. Please try again.
          </div>
        )}

        {/* EMPTY */}
        {!isLoading && !isError && visibleProducts.length === 0 && (
          <div className="py-20 text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              No deals found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Try another discount or price filter.
            </p>

            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-5 text-sm font-semibold text-[#FF3F6C] hover:underline"
            >
              View All Deals
            </button>
          </div>
        )}

        {/* PRODUCTS */}
        {!isLoading && !isError && visibleProducts.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((product) => (
                <SareeCard key={product._id} saree={product} />
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <nav
                aria-label="Deals pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => changePage(safePage - 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-3 text-sm text-gray-700">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => changePage(safePage + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}
