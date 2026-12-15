"use client";

import Spinner from "@/lib/Spinner";
import Pagination from "@/components/Pagination";
import SareeCard from "./SareeCard";

import { useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { sendGTMEvent } from "@next/third-parties/google";
interface SareeProductsProps {
  products: any[];
  isLoading: boolean;
  isError: boolean;
  selectedBrands: string[];
  selectedColor: string[];
  selectedCategory: string[];
  selectedCollection: string[];
  selectedOccasion: string[];
  selectedDiscount: string[];
  sortOption: string;
}

const SareeProducts = ({
  products = [],
  isLoading,
  isError,
  selectedBrands,
  selectedColor,
  selectedCategory,
  selectedCollection,
  selectedOccasion,
  selectedDiscount,
  sortOption,
}: SareeProductsProps) => {
  const [currentPage, setCurrentPage] = useState(1);

  const sareePerPage = 20;

  const productsTopRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();

  const searchTerm = searchParams.get("search") || "";

  // Price filter from URL, e.g. /sarees?maxPrice=999
  const maxPriceParam = searchParams.get("maxPrice");
  const parsedMaxPrice = maxPriceParam
    ? Number(maxPriceParam)
    : null;

  const maxPrice =
    parsedMaxPrice !== null &&
    Number.isFinite(parsedMaxPrice) &&
    parsedMaxPrice > 0
      ? parsedMaxPrice
      : null;
  // =========================
  // NORMALIZE API VALUE
  // =========================
  const normalize = (value: unknown): string => {
    if (value == null) {
      return "";
    }

    // String / number
    if (typeof value === "string" || typeof value === "number") {
      return String(value).trim().toLowerCase();
    }

    // Object
    if (typeof value === "object") {
      const obj = value as {
        name?: unknown;
        title?: unknown;
        label?: unknown;
        slug?: unknown;
      };

      return String(obj.name ?? obj.title ?? obj.label ?? obj.slug ?? "")
        .trim()
        .toLowerCase();
    }

    return "";
  };

  // =========================
  // NORMALIZED SELECTED FILTERS
  // =========================
  const normalizedBrands = useMemo(
    () => selectedBrands.map(normalize),
    [selectedBrands],
  );

  const normalizedColors = useMemo(
    () => selectedColor.map(normalize),
    [selectedColor],
  );

  const normalizedCategories = useMemo(
    () => selectedCategory.map(normalize),
    [selectedCategory],
  );
  const normalizedCollections = useMemo(
    () => selectedCollection.map(normalize),
    [selectedCollection],
  );

  const normalizedOccasions = useMemo(
    () => selectedOccasion.map(normalize),
    [selectedOccasion],
  );

  // =========================
  // RESET PAGINATION
  // =========================
  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedBrands,
    selectedColor,
    selectedCategory,
    selectedCollection,
    selectedOccasion,
    selectedDiscount,
    sortOption,
    searchTerm,
    maxPrice,
  ]);

  // =========================
  // FILTER + SORT
  // =========================
  const filteredAndSortedSarees = useMemo(() => {
    if (!Array.isArray(products)) {
      return [];
    }

    const filtered = products.filter((saree) => {
      if (!saree) {
        return false;
      }

      // =========================
      // PRODUCT VALUES
      // =========================

      const productBrand =
        typeof saree.brand === "object" && saree.brand !== null
          ? normalize(saree.brand.slug ?? saree.brand.name)
          : normalize(saree.brand);

      const productColor = normalize(saree.color);

      const productCollection = normalize(saree.collectionName);

      const productOccasion = normalize(saree.occasion);

      const price = Number(saree.price ?? 0);
      const finalPrice = Number(saree.finalPrice ?? 0);

      // Only include products within the requested selling price.
      const priceMatch =
        maxPrice === null ||
        (Number.isFinite(finalPrice) &&
          finalPrice > 0 &&
          finalPrice <= maxPrice);

      const productDiscount =
        price > finalPrice && price > 0
          ? Math.round(((price - finalPrice) / price) * 100)
          : 0;

      // =========================
      // BRAND MATCH
      // =========================

      const brandMatch =
        normalizedBrands.length === 0 ||
        normalizedBrands.includes(productBrand);

      // =========================
      // COLOR MATCH
      // =========================

      const colorMatch =
        normalizedColors.length === 0 ||
        normalizedColors.includes(productColor);

      // =========================
      // CATEGORY MATCH
      // =========================

      // =========================
      // CATEGORY MATCH (FIXED)
      // =========================

      const categoryValues = [
        saree.category?._id,
        saree.category?.name,
        saree.category?.slug,
        typeof saree.category === "string" ? saree.category : "",
      ]
        .filter(Boolean)
        .map((value) =>
          String(value)
            .trim()
            .toLowerCase()
            .replace(/[\s_-]+/g, "-"),
        );

      const categoryMatch =
        normalizedCategories.length === 0 ||
        normalizedCategories.some((selected) =>
          categoryValues.includes(selected.replace(/[\s_-]+/g, "-")),
        );

      const collectionMatch =
        normalizedCollections.length === 0 ||
        normalizedCollections.includes(productCollection);

      const occasionMatch =
        normalizedOccasions.length === 0 ||
        normalizedOccasions.includes(productOccasion);

      const discountMatch =
        selectedDiscount.length === 0 ||
        selectedDiscount.some(
          (discount) => productDiscount >= Number(discount),
        );

      const normalizedSearchTerm = searchTerm.trim().toLowerCase();

      const searchableValues = [
        saree.title,
        saree.description,
        saree.sku,
        saree.skuId,
        saree.productId,
        saree.styleId,
        saree.collectionName,

        // Brand
        typeof saree.brand === "object" ? saree.brand?.name : saree.brand,

        typeof saree.brand === "object" ? saree.brand?.slug : "",

        // Category
        typeof saree.category === "object"
          ? saree.category?.name
          : saree.category,

        typeof saree.category === "object" ? saree.category?.slug : "",

        // Color
        typeof saree.color === "object" ? saree.color?.name : saree.color,

        typeof saree.color === "object" ? saree.color?.slug : "",

        // Season
        typeof saree.season === "object" ? saree.season?.name : saree.season,

        // Other useful saree fields
        saree.fabric,
        saree.pattern,
        saree.occasion,
        saree.work,
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      const searchMatch =
        normalizedSearchTerm === "" ||
        searchableValues.some((value) => value.includes(normalizedSearchTerm));

      return (
        brandMatch &&
        colorMatch &&
        categoryMatch &&
        collectionMatch &&
        occasionMatch &&
        discountMatch &&
        priceMatch &&
        searchMatch
      );
    });

    // =========================
    // SORT
    // =========================

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case "newest": {
          const dateA = new Date(a.createdAt ?? 0).getTime();

          const dateB = new Date(b.createdAt ?? 0).getTime();

          return dateB - dateA;
        }

        case "oldest": {
          const dateA = new Date(a.createdAt ?? 0).getTime();

          const dateB = new Date(b.createdAt ?? 0).getTime();

          return dateA - dateB;
        }

        case "price-low":
          return Number(a.finalPrice ?? 0) - Number(b.finalPrice ?? 0);

        case "price-high":
          return Number(b.finalPrice ?? 0) - Number(a.finalPrice ?? 0);

        default:
          return 0;
      }
    });
  }, [
    products,
    normalizedBrands,
    normalizedColors,
    normalizedCategories,
    normalizedCollections,
    normalizedOccasions,
    selectedDiscount,
    sortOption,
    searchTerm,
  ]);

  // =========================
  // PAGINATION
  // =========================

  const totalPages = Math.ceil(filteredAndSortedSarees.length / sareePerPage);

  const paginatedSarees = filteredAndSortedSarees.slice(
    (currentPage - 1) * sareePerPage,
    currentPage * sareePerPage,
  );

  // =============================================
  // GA4 - VIEW ITEM LIST TRACKING
  // =============================================

  const trackedListRef = useRef<string>("");

  useEffect(() => {
    if (isLoading || isError || paginatedSarees.length === 0) {
      return;
    }

    const items = paginatedSarees.map((saree, index) => ({
      item_id: String(saree._id),
      item_name: String(saree.title ?? ""),
      item_brand:
        typeof saree.brand === "object"
          ? (saree.brand?.name ?? "")
          : (saree.brand ?? ""),
      item_category:
        typeof saree.category === "object"
          ? (saree.category?.name ?? "")
          : (saree.category ?? ""),
      item_variant:
        typeof saree.color === "object"
          ? (saree.color?.name ?? "")
          : (saree.color ?? ""),
      price: Number(saree.finalPrice ?? 0),
      quantity: 1,
      index: (currentPage - 1) * sareePerPage + index,
      item_list_id: "sarees_listing",
      item_list_name: "Sarees Listing",
    }));

    const trackingKey = JSON.stringify({
      page: currentPage,
      items: items.map((item) => item.item_id),
      filters: {
        selectedBrands,
        selectedColor,
        selectedCategory,
        selectedCollection,
        selectedOccasion,
        selectedDiscount,
        searchTerm,
        sortOption,
      },
    });

    if (trackedListRef.current === trackingKey) {
      return;
    }

    trackedListRef.current = trackingKey;

    sendGTMEvent({ ecommerce: null });

    sendGTMEvent({
      event: "view_item_list",
      ecommerce: {
        item_list_id: "sarees_listing",
        item_list_name: "Sarees Listing",
        items,
      },
    });
  }, [
    paginatedSarees,
    currentPage,
    isLoading,
    isError,
    selectedBrands,
    selectedColor,
    selectedCategory,
    selectedCollection,
    selectedOccasion,
    selectedDiscount,
    searchTerm,
    sortOption,
  ]);

  // =========================
  // PAGE CHANGE
  // =========================

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    requestAnimationFrame(() => {
      productsTopRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // =========================
  // ERROR
  // =========================

  if (isError) {
    return (
      <div className="py-12 text-center text-red-500">
        Unable to load sarees. Please try again.
      </div>
    );
  }

  // =========================
  // LOADING
  // =========================

  if (isLoading) {
    return <Spinner />;
  }

  // =========================
  // UI
  // =========================

  return (
    <div ref={productsTopRef} className="scroll-mt-24 space-y-8">
      {paginatedSarees.length > 0 ? (
        <>
          {/* =========================
              PRODUCT GRID
          ========================= */}

          <div
            //           className="
            //   grid
            //   grid-cols-1
            //   gap-4
            //   sm:grid-cols-2
            //   lg:grid-cols-4
            //   xl:grid-cols-5
            // "
            className="
    grid
    grid-cols-2
    gap-2
    sm:gap-3
    md:grid-cols-3
    lg:grid-cols-4
    xl:grid-cols-5
  "
          >
            {paginatedSarees.map((saree) => (
              <SareeCard key={saree._id} saree={saree} />
            ))}
          </div>

          {/* =========================
              PAGINATION
          ========================= */}

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      ) : (
        <div className="py-12 text-center text-muted-foreground">
          No sarees found.
        </div>
      )}
    </div>
  );
};

export default SareeProducts;
