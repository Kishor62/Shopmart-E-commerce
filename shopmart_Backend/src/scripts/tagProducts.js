// Existing database mein collection tag lagao (reseed ke bina).
//   npm run tag -- diwali --minDiscount 20
//   npm run tag -- diwali --category home --category grocery
//   npm run tag -- diwali --remove
import mongoose from "mongoose";
import { Product } from "../models/Product.js";

const args = process.argv.slice(2);
const tag = args[0]?.toLowerCase();
if (!tag || tag.startsWith("--")) {
  console.log("Usage: npm run tag -- <tag> [--minDiscount 20] [--category home] [--maxPrice 999] [--remove]");
  process.exit(1);
}
const get = (k) => args.flatMap((a, i) => (a === `--${k}` ? [args[i + 1]] : []));
const categories = get("category").map((c) => c.toLowerCase());
const [minDiscount] = get("minDiscount");
const [maxPrice] = get("maxPrice");

const filter = { isActive: true };
if (categories.length) filter.category = { $in: categories };
if (minDiscount) filter.discountPercentage = { $gte: Number(minDiscount) };
if (maxPrice) {
  filter.$expr = {
    $lte: [{ $multiply: ["$price", { $subtract: [1, { $divide: [{ $ifNull: ["$discountPercentage", 0] }, 100] }] }] }, Number(maxPrice)],
  };
}

await mongoose.connect(process.env.MONGO_URI);
const r = await Product.updateMany(filter, args.includes("--remove") ? { $pull: { tags: tag } } : { $addToSet: { tags: tag } });
console.log(`${args.includes("--remove") ? "Removed" : "Added"} tag "${tag}": ${r.modifiedCount} products changed (${r.matchedCount} matched)`);
await mongoose.disconnect();
