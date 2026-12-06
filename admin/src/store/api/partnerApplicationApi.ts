import { api, BASE_URL } from "../api";

export type PartnerApplicationStatus =
  | "new"
  | "reviewing"
  | "approved"
  | "rejected";

export type PartnershipType =
  | "creator"
  | "technology"
  | "strategic"
  | "seller-growth"
  | "marketing"
  | "logistics"
  | "other";

export interface PartnerApplication {
  _id: string;
  fullName: string;
  company?: string;
  email: string;
  mobile: string;
  website?: string;
  partnershipType: PartnershipType;
  message: string;
  status: PartnerApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerApplicationsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PartnerApplicationStatus | "";
}

export interface PartnerApplicationsData {
  applications: PartnerApplication[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    total: number;
    new: number;
    reviewing: number;
    approved: number;
    rejected: number;
  };
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const partnerApplicationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminPartnerApplications: builder.query<
      PartnerApplicationsData,
      PartnerApplicationsParams | void
    >({
      query: (params) => ({
        url: `${BASE_URL}/partner-applications/admin`,
        method: "GET",
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
          ...(params?.search ? { search: params.search } : {}),
          ...(params?.status ? { status: params.status } : {}),
        },
      }),
      transformResponse: (response: ApiResponse<PartnerApplicationsData>) =>
        response.data,
    }),
  }),
  overrideExisting: false,
});

export const { useGetAdminPartnerApplicationsQuery } = partnerApplicationApi;
