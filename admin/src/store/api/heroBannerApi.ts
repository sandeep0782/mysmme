import { api, BASE_URL } from "../api";

const URLS = {
  ALL: `${BASE_URL}/hero-banners`,
  ADMIN: `${BASE_URL}/hero-banners/admin`,
  BY_ID: (id: string) => `${BASE_URL}/hero-banners/${id}`,
};

export type HeroBanner = {
  _id: string;
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type BannerListResponse = {
  success?: boolean;
  data: HeroBanner[];
  message?: string;
};
type BannerResponse = { success?: boolean; data: HeroBanner; message?: string };

export const heroBannerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPublicHeroBanners: builder.query<BannerListResponse, void>({
      query: () => ({ url: URLS.ALL, method: "GET" }),
      providesTags: [{ type: "HeroBanner", id: "LIST" }],
    }),
    getAdminHeroBanners: builder.query<BannerListResponse, void>({
      query: () => ({ url: URLS.ADMIN, method: "GET" }),
      providesTags: (result) => [
        { type: "HeroBanner", id: "LIST" },
        ...(result?.data ?? []).map((item) => ({
          type: "HeroBanner" as const,
          id: item._id,
        })),
      ],
    }),
    addHeroBanner: builder.mutation<BannerResponse, FormData>({
      query: (data) => ({ url: URLS.ALL, method: "POST", body: data }),
      invalidatesTags: [{ type: "HeroBanner", id: "LIST" }],
    }),
    updateHeroBanner: builder.mutation<
      BannerResponse,
      { id: string; data: FormData }
    >({
      query: ({ id, data }) => ({
        url: URLS.BY_ID(id),
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "HeroBanner", id },
        { type: "HeroBanner", id: "LIST" },
      ],
    }),
    deleteHeroBanner: builder.mutation<unknown, string>({
      query: (id) => ({ url: URLS.BY_ID(id), method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "HeroBanner", id },
        { type: "HeroBanner", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPublicHeroBannersQuery,
  useGetAdminHeroBannersQuery,
  useAddHeroBannerMutation,
  useUpdateHeroBannerMutation,
  useDeleteHeroBannerMutation,
} = heroBannerApi;
