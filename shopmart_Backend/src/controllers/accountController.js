// Logged-in user ke apne account ke wo kaam jo authController mein nahi the:
// profile picture upload aur saved address edit.
// (Profile, password, address add/delete, orders, wishlist pehle se aapke controllers mein hain.)
//
// ASSUMPTION: `protect` middleware req.user set karta hai, aur User model mein `addresses` subdocument array hai.
import mongoose from "mongoose";
import { publicUrl } from "../middleware/upload.js";

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const meId = (req) => req.user?._id ?? req.user?.id;

const safeUser = (doc) => {
  const u = typeof doc.toJSON === "function" ? doc.toJSON() : { ...doc };
  for (const k of ["password", "passwordHash", "resetOtp", "otp", "otpExpires", "__v"]) delete u[k];
  if (u._id && !u.id) u.id = String(u._id);
  delete u._id;
  return u;
};

// POST /api/account/avatar   (multipart, field "image")
export const uploadAvatar = wrap(async (req, res) => {
  const User = mongoose.models.User;
  const url = publicUrl(req, req.file);
  const doc = await User.findByIdAndUpdate(meId(req), { avatar: url }, { new: true });
  if (!doc) return fail(res, 404, "User nahi mila");
  // Agar User schema mein `avatar` field nahi hai to mongoose use chupchap hata deta hai. Ye usi ko pakadta hai.
  if (doc.get("avatar") !== url) {
    return fail(res, 500, "User model mein `avatar: { type: String, default: \"\" }` field add karo, phir dobara try karo.");
  }
  res.json({ success: true, user: safeUser(doc) });
});

// Address ke jo fields edit ho sakte hain. Schema mein jo field nahi hoga, mongoose use ignore kar dega.
const ADDRESS_FIELDS = [
  "label", "type", "name", "fullName", "phone", "mobile",
  "line1", "line2", "street", "address", "addressLine1", "addressLine2", "landmark",
  "city", "state", "pincode", "zip", "postalCode", "country", "isDefault",
];

// PATCH /api/account/addresses/:id
export const updateAddress = wrap(async (req, res) => {
  const User = mongoose.models.User;
  const body = req.body || {};
  const $set = {};
  for (const k of ADDRESS_FIELDS) {
    if (body[k] === undefined) continue;
    $set[`addresses.$.${k}`] = typeof body[k] === "string" ? body[k].trim().slice(0, 200) : body[k];
  }
  if (!Object.keys($set).length) return fail(res, 400, "Badalne ke liye kuch nahi mila");

  const doc = await User.findOneAndUpdate({ _id: meId(req), "addresses._id": req.params.id }, { $set }, { new: true, runValidators: true });
  if (!doc) return fail(res, 404, "Address nahi mila");
  res.json({ success: true, user: safeUser(doc), addresses: doc.addresses });
});
