import { api } from "../api";

// ============================================================
// TYPES
// ============================================================

export type PartnershipType =
  | "creator"
  | "technology"
  | "strategic"
  | "seller-growth"
  | "marketing"
  | "logistics"
  | "other";

export interface PartnerApplicationPayload {
  fullName: string;
  company?: string;
  email: string;
  mobile: string;
  website?: string;
  partnershipType: PartnershipType;
  message: string;
  agreed: boolean;
}

export interface PartnerApplicationResponse {
  success: boolean;
  message: string;
  applicationId?: string;
}

// ============================================================
// PUBLIC PARTNERSHIP APPLICATION API
// ============================================================

export const partnerApplicationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createPartnerApplication: builder.mutation<
      PartnerApplicationResponse,
      PartnerApplicationPayload
    >({
      query: (payload) => ({
        url: "/partner-applications",
        method: "POST",
        body: payload,
      }),
    }),
  }),
});

export const { useCreatePartnerApplicationMutation } = partnerApplicationApi;
