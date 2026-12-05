
"use client";

import { useState, type FormEvent } from "react";

import {
  useGetProductReviewsQuery,
  useAddOrUpdateReviewMutation,
} from "@/store/api/reviewApi";

interface Props {
  productId: string;
}

interface ApiError {
  status?: number | string;
  data?: {
    message?: string;
  };
}

export default function ProductReviews({ productId }: Props) {
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  // FETCH PRODUCT REVIEWS
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetProductReviewsQuery(productId, {
    skip: !productId,
  });

  // SUBMIT OR UPDATE REVIEW
  const [
    submitReview,
    { isLoading: isSubmitting },
  ] = useAddOrUpdateReviewMutation();

  const reviews = data?.data ?? [];

  // CALCULATE AVERAGE RATING
  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / reviews.length
      : 0;

  // SUBMIT REVIEW
  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!productId) {
      setError("Product information is missing.");
      return;
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      setError("Please select a rating between 1 and 5 stars.");
      return;
    }

    const cleanComment = comment.trim();

    if (
      cleanComment.length < 10 ||
      cleanComment.length > 2000
    ) {
      setError(
        "Review must contain between 10 and 2000 characters."
      );
      return;
    }

    try {
      await submitReview({
        productId,
        rating,
        comment: cleanComment,
      }).unwrap();

      setMessage(
        "Your review has been submitted successfully."
      );

      setRating(0);
      setComment("");

      // REFRESH REVIEWS
      refetch();
    } catch (err: unknown) {
      const apiError = err as ApiError;

      if (apiError.status === 401) {
        setError(
          "Please log in to submit your review."
        );
      } else if (apiError.status === 403) {
        setError(
          "Only customers who purchased and received this product can submit a review."
        );
      } else {
        setError(
          apiError.data?.message ||
            "Unable to submit your review. Please try again."
        );
      }
    }
  };

  // STAR DISPLAY
  const renderStars = (value: number) => {
    const roundedRating = Math.max(
      0,
      Math.min(5, Math.round(value))
    );

    return (
      <span
        className="inline-flex items-center gap-0.5"
        aria-label={`${value.toFixed(1)} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            aria-hidden="true"
            className={
              star <= roundedRating
                ? "text-amber-500"
                : "text-gray-300"
            }
          >
            ★
          </span>
        ))}
      </span>
    );
  };

  return (
    <section
      id="customer-reviews"
      className="my-10 rounded-lg border border-gray-200 bg-white p-5 md:p-7"
    >
      {/* SECTION TITLE */}
      <h2 className="mb-6 text-xl font-semibold text-gray-900">
        Customer Ratings & Reviews
      </h2>

      {/* LOADING STATE */}
      {isLoading && (
        <p className="text-sm text-gray-500">
          Loading customer reviews...
        </p>
      )}

      {/* FETCH ERROR */}
      {isError && (
        <div className="mb-6">
          <p className="text-sm text-red-600">
            Unable to load customer reviews.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-sm font-medium text-[#FF3F6C] hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* RATINGS SUMMARY */}
      {!isLoading && !isError && (
        <>
          <div className="mb-6 flex items-center gap-5 border-b border-gray-200 pb-6">
            <div className="text-4xl font-bold text-gray-900">
              {averageRating.toFixed(1)}
            </div>

            <div>
              <div className="text-xl">
                {renderStars(averageRating)}
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {reviews.length} customer{" "}
                {reviews.length === 1
                  ? "review"
                  : "reviews"}
              </p>
            </div>
          </div>

          {/* CUSTOMER REVIEWS */}
          <div className="space-y-5">
            {reviews.length === 0 ? (
              <div className="rounded-md bg-gray-50 p-5 text-center">
                <p className="font-medium text-gray-800">
                  No reviews yet
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Be the first verified buyer to review
                  this saree.
                </p>
              </div>
            ) : (
              reviews.map((review) => {
                const customerName =
                  typeof review.user === "object" &&
                  review.user !== null
                    ? review.user.name || "Customer"
                    : "Customer";

                return (
                  <article
                    key={review._id}
                    className="border-b border-gray-100 pb-5 last:border-b-0"
                  >
                    {/* CUSTOMER NAME AND RATING */}
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold text-gray-900">
                        {customerName}
                      </span>

                      <span className="text-base">
                        {renderStars(review.rating)}
                      </span>
                    </div>

                    {/* REVIEW COMMENT */}
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                      {review.comment}
                    </p>

                    {/* REVIEW DATE */}
                    <p className="mt-2 text-xs text-gray-400">
                      {review.createdAt
                        ? new Date(
                            review.createdAt
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </>
      )}

      {/* REVIEW SUBMISSION FORM */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 border-t border-gray-200 pt-6"
      >
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          Write a Review
        </h3>

        <p className="mb-5 text-sm leading-6 text-gray-500">
          Only customers who have purchased and received
          this product can submit a review.
        </p>

        {/* STAR RATING SELECTOR */}
        <div className="mb-5">
          <p className="mb-2 text-sm font-medium text-gray-700">
            Your Rating
          </p>

          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Select your rating"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} ${
                  star === 1 ? "star" : "stars"
                }`}
                aria-pressed={rating === star}
                onClick={() => setRating(star)}
                className={`cursor-pointer text-3xl transition-transform hover:scale-110 ${
                  star <= rating
                    ? "text-amber-500"
                    : "text-gray-300"
                }`}
              >
                ★
              </button>
            ))}
          </div>

          {rating > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              You selected {rating} out of 5 stars.
            </p>
          )}
        </div>

        {/* COMMENT INPUT */}
        <div>
          <label
            htmlFor="product-review-comment"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Your Review
          </label>

          <textarea
            id="product-review-comment"
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            placeholder="Tell us about the fabric, quality, design, comfort and your shopping experience..."
            maxLength={2000}
            minLength={10}
            rows={4}
            required
            className="w-full resize-y rounded-md border border-gray-300 p-3 text-sm text-gray-800 outline-none transition-colors focus:border-[#FF3F6C]"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {comment.length}/2000 characters
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <p
            role="alert"
            className="mt-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* SUCCESS MESSAGE */}
        {message && (
          <p
            role="status"
            className="mt-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting || !productId}
          className="mt-5 rounded-md bg-[#FF3F6C] px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Submitting Review..."
            : "Submit Review"}
        </button>
      </form>
    </section>
  );
}
