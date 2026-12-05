import { api, BASE_URL } from "../api";

// ============================================================
// API URLS
// ============================================================

const API_URLS = {
  PUBLIC_BANNERS: `${BASE_URL}/hero-banners`,
  ADMIN_BANNERS: `${BASE_URL}/hero-banners/admin`,
  BANNER_BY_ID: (id: string) => `${BASE_URL}/hero-banners/${id}`,
};

// ============================================================
// TYPES
// ============================================================

export type HeroBanner = {
  _id: string;
  image: string;
  imagePublicId?: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryButtonText?: string;
  primaryButtonLink?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  bannerType?: "dynamic" | "imageOnly";
  bannerLink?: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type HeroBannersResponse = {
  success?: boolean;
  data: HeroBanner[];
  message?: string;
};

type HeroBannerResponse = {
  success?: boolean;
  data: HeroBanner;
  message?: string;
};

// ============================================================
// API ENDPOINTS
// ============================================================

export const heroBannerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // PUBLIC: GET ACTIVE BANNERS
    getPublicHeroBanners: builder.query<HeroBannersResponse, void>({
      query: () => ({
        url: API_URLS.PUBLIC_BANNERS,
        method: "GET",
      }),

      providesTags: [
        {
          type: "HeroBanner",
          id: "LIST",
        },
      ],
    }),

    // ADMIN: GET ALL BANNERS
    getAdminHeroBanners: builder.query<HeroBannersResponse, void>({
      query: () => ({
        url: API_URLS.ADMIN_BANNERS,
        method: "GET",
      }),

      providesTags: (result) => [
        {
          type: "HeroBanner",
          id: "LIST",
        },

        ...(result?.data ?? []).map((banner) => ({
          type: "HeroBanner" as const,
          id: banner._id,
        })),
      ],
    }),

    // ADMIN: ADD BANNER
    addHeroBanner: builder.mutation<HeroBannerResponse, FormData>({
      query: (data) => ({
        url: API_URLS.PUBLIC_BANNERS,
        method: "POST",
        body: data,
      }),

      invalidatesTags: [
        {
          type: "HeroBanner",
          id: "LIST",
        },
      ],
    }),

    // ADMIN: UPDATE BANNER
    updateHeroBanner: builder.mutation<
      HeroBannerResponse,
      {
        id: string;
        data: FormData;
      }
    >({
      query: ({ id, data }) => ({
        url: API_URLS.BANNER_BY_ID(id),
        method: "PUT",
        body: data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: "HeroBanner",
          id,
        },
        {
          type: "HeroBanner",
          id: "LIST",
        },
      ],
    }),

    // ADMIN: DELETE BANNER
    deleteHeroBanner: builder.mutation<unknown, string>({
      query: (id) => ({
        url: API_URLS.BANNER_BY_ID(id),
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: "HeroBanner",
          id,
        },
        {
          type: "HeroBanner",
          id: "LIST",
        },
      ],
    }),
  }),

  overrideExisting: false,
});

// ============================================================
// EXPORT HOOKS
// ============================================================

export const {
  useGetPublicHeroBannersQuery,
  useGetAdminHeroBannersQuery,
  useAddHeroBannerMutation,
  useUpdateHeroBannerMutation,
  useDeleteHeroBannerMutation,
} = heroBannerApi;
