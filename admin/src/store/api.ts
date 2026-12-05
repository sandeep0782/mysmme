import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
  }),
  tagTypes: [
    "User",
    "Product",
    "Cart",
    "Order",
    "Address",
    "Wishlist",
    "Season",
    "Brand",
    "Category",
    "Color",
    "ProductImport",
    "SellerOrder",
    "Reel",
    "Campaign",
    "Earning",
    "Contact",
    "Blog",
    "HeroBanner",
  ],
  endpoints: (builder) => ({}),
  // Refetch when the component mounts again

  refetchOnFocus: true,
  refetchOnReconnect: true,
});
