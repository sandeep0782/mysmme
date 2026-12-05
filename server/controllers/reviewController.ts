import { Request, Response } from "express";
import mongoose from "mongoose";
import Review from "../models/Review";
import Product from "../models/Product";
import Order from "../models/ProductOrder";
import { response } from "../utils/responseHandler";

/**
 * CREATE OR UPDATE REVIEW
 */
export const addOrUpdateReview = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { productId } = req.params as { productId: string };
    const { rating, comment } = req.body ?? {};

    // 1. Authentication
    if (!userId) {
      return response(res, 401, "Authentication required");
    }

    // 2. Validate product ID BEFORE database queries
    if (!mongoose.isValidObjectId(productId)) {
      return response(res, 400, "Invalid product ID");
    }

    // 3. Validate rating
    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return response(res, 400, "Rating must be an integer between 1 and 5");
    }

    // 4. Validate comment
    if (
      typeof comment !== "string" ||
      comment.trim().length < 10 ||
      comment.trim().length > 2000
    ) {
      return response(
        res,
        400,
        "Review must contain between 10 and 2000 characters",
      );
    }

    const cleanComment = comment.trim();

    // 5. Check product
    const product = await Product.findById(productId);

    if (!product) {
      return response(res, 404, "Product not found");
    }

    // 6. Verify customer purchased and received product
    const verifiedOrder = await Order.exists({
      user: userId,
      "items.product": productId,
      paymentStatus: "completed",
      status: "delivered",
    });

    if (!verifiedOrder) {
      return response(
        res,
        403,
        "Only customers who have purchased and received this product can submit a review",
      );
    }

    // 7. Create or update review
    let review = await Review.findOne({
      user: userId,
      product: productId,
    });

    if (review) {
      review.rating = rating;
      review.comment = cleanComment;
      await review.save();
    } else {
      review = await Review.create({
        user: userId,
        product: productId,
        rating,
        comment: cleanComment,
      });
    }

    // 8. Recalculate product rating
    await updateProductRating(productId);

    return response(res, 200, "Review submitted successfully", review);
  } catch (error: any) {
    if (error.code === 11000) {
      return response(res, 409, "You already reviewed this product");
    }

    console.error("Review submission error:", error);

    return response(res, 500, "Failed to submit review");
  }
};

/**
 * GET REVIEWS BY PRODUCT
 */
export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return response(res, 400, "Invalid product ID");
    }

    const reviews = await Review.find({
      product: productId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();

    return response(res, 200, "Reviews fetched successfully", reviews);
  } catch (error) {
    console.error("Fetch reviews error:", error);
    return response(res, 500, "Failed to fetch reviews");
  }
};

/**
 * DELETE REVIEW
 */
export const deleteReview = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { reviewId } = req.params;

    if (!userId) {
      return response(res, 401, "Authentication required");
    }

    if (!mongoose.isValidObjectId(reviewId)) {
      return response(res, 400, "Invalid review ID");
    }

    // Only the review owner can delete
    const review = await Review.findOneAndDelete({
      _id: reviewId,
      user: userId,
    });

    if (!review) {
      return response(res, 404, "Review not found");
    }

    await updateProductRating(review.product);

    return response(res, 200, "Review deleted successfully");
  } catch (error) {
    console.error("Delete review error:", error);
    return response(res, 500, "Failed to delete review");
  }
};

/**
 * UPDATE PRODUCT AVERAGE RATING
 */
const updateProductRating = async (
  productId: mongoose.Types.ObjectId | string,
) => {
  const result = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId.toString()),
      },
    },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const stats = result[0];

  await Product.findByIdAndUpdate(productId, {
    rating: stats ? Number(stats.avgRating.toFixed(1)) : 0,
    numReviews: stats ? stats.numReviews : 0,
  });
};
