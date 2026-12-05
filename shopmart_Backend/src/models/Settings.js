import mongoose from "mongoose";

// Poore store ki ek hi settings document (key = "main")
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    storeName: { type: String, default: "ShopMart" },
    supportEmail: { type: String, default: "" },
    supportPhone: { type: String, default: "" },
    freeShippingAbove: { type: Number, default: 499 },
    shippingFee: { type: Number, default: 40 },
    codEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

settingsSchema.set("toJSON", {
  transform: (_doc, r) => {
    delete r._id;
    delete r.__v;
    delete r.key;
    return r;
  },
});

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
