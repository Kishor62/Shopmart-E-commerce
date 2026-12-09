import mongoose from "mongoose";

// Delivery address (alag collection). Har address ek user ka hota hai (user ID token se aati hai, body se kabhi nahi).
const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true }, // 10 digit Indian mobile
    pincode: { type: String, required: true, trim: true }, // 6 digit
    houseNumber: { type: String, required: true, trim: true, maxlength: 80 },
    street: { type: String, required: true, trim: true, maxlength: 160 },
    locality: { type: String, trim: true, maxlength: 80, default: "" },
    landmark: { type: String, trim: true, maxlength: 80, default: "" },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    state: { type: String, required: true, trim: true, maxlength: 60 },
    addressType: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Ek user ka sirf ek default address ho sakta hai (database level guarantee)
addressSchema.index({ user: 1, isDefault: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

addressSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, r) => {
    r.id = String(r._id);
    delete r._id;
    delete r.__v;
    delete r.user; // user ID bahar nahi bhejte
    return r;
  },
});

// Ek baar legacy (user.addresses) se import ho chuka user, taaki delete ke baad dobara import na ho
const migrationSchema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, unique: true } });

export const AddressMigration = mongoose.models.AddressMigration || mongoose.model("AddressMigration", migrationSchema);
export default mongoose.models.Address || mongoose.model("Address", addressSchema);
