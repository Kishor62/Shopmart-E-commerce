import mongoose from "mongoose";
import { Review } from "../models/Review.js";
import { Product } from "../models/Product.js";
import { AppError } from "../utils/AppError.js";

const round1 = (n) => Math.round(n * 10) / 10;

// { average, count, reviewsCount, distribution: {5,4,3,2,1} } computed from real reviews
async function summarize(productId) {
  const rows = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$rating",
        n: { $sum: 1 },
        withText: { $sum: { $cond: [{ $gt: [{ $strLenCP: { $ifNull: ["$comment", ""] } }, 0] }, 1, 0] } },
      },
    },
  ]);

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let count = 0;
  let total = 0;
  let reviewsCount = 0;
  for (const r of rows) {
    distribution[r._id] = r.n;
    count += r.n;
    total += r._id * r.n;
    reviewsCount += r.withText;
  }
  return { average: count ? round1(total / count) : 0, count, reviewsCount, distribution };
}

// GET /api/products/:id/reviews?page=&limit=
export async function listReviews(req, res) {
  const { id } = req.params;
  const { page, limit } = req.validatedQuery;

  if (!(await Product.exists({ _id: id }))) throw new AppError("Product not found", 404);

  const [summary, reviews, total] = await Promise.all([
    summarize(id),
    Review.find({ product: id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name"),
    Review.countDocuments({ product: id }),
  ]);

  res.json({
    success: true,
    summary,
    reviews: reviews.map((r) => ({
      id: r._id,
      rating: r.rating,
      comment: r.comment,
      // only the first name is shown publicly
      userName: (r.user?.name || "Customer").split(" ")[0],
      createdAt: r.createdAt,
    })),
    total,
    page,
    pages: Math.ceil(total / limit),
  });
}

// POST /api/products/:id/reviews  { rating, comment? }   (login required)
// Posting again edits your earlier review. Product rating/ratingCount are recalculated from all reviews.
export async function createReview(req, res) {
  const { id } = req.params;
  if (!(await Product.exists({ _id: id, isActive: true }))) throw new AppError("Product not found", 404);

  const review = await Review.findOneAndUpdate(
    { product: id, user: req.user._id },
    { $set: { rating: req.body.rating, comment: req.body.comment ?? "" } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const summary = await summarize(id);
  await Product.updateOne({ _id: id }, { $set: { rating: summary.average, ratingCount: summary.count } });

  res.status(201).json({ success: true, review, summary });
}
