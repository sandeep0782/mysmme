import { api } from "../api";

export interface ProductReview {
  _id: string;
  product: string;
  user: { _id: string; name?: string } | string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const reviewApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProductReviews: builder.query<ApiResponse<ProductReview[]>, string>({
      query: (productId) => `/reviews/${productId}`,
      providesTags: (_result, _error, productId) => [
        { type: "Review", id: productId },
      ],
    }),

    addOrUpdateReview: builder.mutation<
      ApiResponse<ProductReview>,
      {
        productId: string;
        rating: number;
        comment: string;
      }
    >({
      query: ({ productId, rating, comment }) => ({
        url: `/reviews/${productId}`,
        method: "POST",
        body: { rating, comment },
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Review", id: productId },
        { type: "Product", id: productId },
      ],
    }),

    deleteReview: builder.mutation<
      ApiResponse<null>,
      { reviewId: string; productId: string }
    >({
      query: ({ reviewId }) => ({
        url: `/reviews/${reviewId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Review", id: productId },
        { type: "Product", id: productId },
      ],
    }),
  }),
});

export const {
  useGetProductReviewsQuery,
  useAddOrUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;
