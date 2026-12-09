// Logged-in user ke delivery addresses. Sab routes `protect` ke peeche hain (routes/index.js).
// Security: user ID hamesha req.user se aati hai, body se nahi. Har query mein `user` filter hai,
// isliye koi doosre user ka address dekh, badal ya delete nahi kar sakta.
import mongoose from "mongoose";
import Address, { AddressMigration } from "../models/Address.js";

const MAX_ADDRESSES = 10;
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (res, status, message, errors) => res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
const meId = (req) => req.user?._id ?? req.user?.id;
const isId = (v) => mongoose.isValidObjectId(v);

// ---------- Validation (sirf allowed fields, trim + limits) ----------
const clean = (v, max) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

export function validateAddress(body = {}, { partial = false } = {}) {
  const errors = {};
  const out = {};
  const take = (key, max, { required = true } = {}) => {
    if (body[key] === undefined && partial) return;
    const v = clean(body[key], max);
    if (!v && required) errors[key] = "Zaroori hai";
    else out[key] = v;
  };

  take("fullName", 80);
  take("houseNumber", 80);
  take("street", 160);
  take("city", 60);
  take("state", 60);
  take("locality", 80, { required: false });
  take("landmark", 80, { required: false });

  if (!(partial && body.phone === undefined)) {
    const phone = String(body.phone ?? "").replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = "10 digit ka sahi mobile number daalo";
    else out.phone = phone;
  }
  if (!(partial && body.pincode === undefined)) {
    const pin = String(body.pincode ?? "").trim();
    if (!/^[1-9]\d{5}$/.test(pin)) errors.pincode = "6 digit ka sahi pincode daalo";
    else out.pincode = pin;
  }
  if (body.addressType !== undefined || !partial) {
    const t = body.addressType ?? "Home";
    if (!["Home", "Work", "Other"].includes(t)) errors.addressType = "Home, Work ya Other chuno";
    else out.addressType = t;
  }
  for (const [key, lim] of [["latitude", 90], ["longitude", 180]]) {
    if (body[key] === undefined) continue;
    const n = num(body[key]);
    if (n !== null && (!Number.isFinite(n) || Math.abs(n) > lim)) errors[key] = "Sahi coordinate nahi hai";
    else out[key] = n;
  }
  if (body.isDefault !== undefined) out.isDefault = body.isDefault === true || body.isDefault === "true";
  return { errors, data: out };
}

// ---------- Purane user.addresses ko ek baar import karna (taaki purane saved address na khoyein) ----------
async function importLegacy(userId) {
  const done = await AddressMigration.findOne({ user: userId }).lean();
  if (done) return;
  try {
    await AddressMigration.create({ user: userId });
  } catch {
    return; // koi aur request pehle se import kar rahi hai
  }
  try {
    const raw = await mongoose.models.User?.findById(userId).select("addresses").lean();
    const legacy = raw?.addresses || [];
    let first = true;
    for (const a of legacy) {
      const { errors, data } = validateAddress({
        fullName: a.fullName || a.name,
        phone: a.phone || a.mobile,
        pincode: a.pincode || a.zip || a.postalCode,
        houseNumber: a.houseNumber || a.line1 || a.addressLine1 || a.address,
        street: a.street || a.line2 || a.addressLine2 || a.line1 || a.address,
        locality: a.locality,
        landmark: a.landmark,
        city: a.city,
        state: a.state,
        addressType: ["Home", "Work", "Other"].includes(a.addressType || a.label || a.type) ? a.addressType || a.label || a.type : "Home",
      });
      if (Object.keys(errors).length) continue; // adhura purana address skip
      await Address.create({ ...data, user: userId, isDefault: first });
      first = false;
    }
  } catch (e) {
    console.error("legacy address import failed:", e.message);
  }
}

const sorted = (userId) => Address.find({ user: userId }).sort({ isDefault: -1, updatedAt: -1 });

// GET /api/addresses
export const list = wrap(async (req, res) => {
  const userId = meId(req);
  await importLegacy(userId);
  res.json({ success: true, addresses: await sorted(userId) });
});

// POST /api/addresses
export const create = wrap(async (req, res) => {
  const userId = meId(req);
  const { errors, data } = validateAddress(req.body);
  if (Object.keys(errors).length) return fail(res, 400, "Address mein galtiyan hain", errors);

  const count = await Address.countDocuments({ user: userId });
  if (count >= MAX_ADDRESSES) return fail(res, 400, `Zyada se zyada ${MAX_ADDRESSES} address save ho sakte hain`);

  const makeDefault = count === 0 || data.isDefault === true; // pehla address apne aap default
  delete data.isDefault;
  const doc = await Address.create({ ...data, user: userId, isDefault: false });
  if (makeDefault) await setDefaultFor(userId, doc._id);
  res.status(201).json({ success: true, address: await Address.findById(doc._id), addresses: await sorted(userId) });
});

// PUT /api/addresses/:id
export const update = wrap(async (req, res) => {
  const userId = meId(req);
  if (!isId(req.params.id)) return fail(res, 400, "Galat address ID");
  const { errors, data } = validateAddress(req.body, { partial: true });
  if (Object.keys(errors).length) return fail(res, 400, "Address mein galtiyan hain", errors);

  const makeDefault = data.isDefault === true;
  delete data.isDefault;
  const doc = await Address.findOneAndUpdate({ _id: req.params.id, user: userId }, { $set: data }, { new: true, runValidators: true });
  if (!doc) return fail(res, 404, "Address nahi mila");
  if (makeDefault) await setDefaultFor(userId, doc._id);
  res.json({ success: true, address: await Address.findById(doc._id), addresses: await sorted(userId) });
});

// DELETE /api/addresses/:id
export const remove = wrap(async (req, res) => {
  const userId = meId(req);
  if (!isId(req.params.id)) return fail(res, 400, "Galat address ID");
  const doc = await Address.findOneAndDelete({ _id: req.params.id, user: userId });
  if (!doc) return fail(res, 404, "Address nahi mila");
  if (doc.isDefault) {
    const next = await Address.findOne({ user: userId }).sort({ updatedAt: -1 });
    if (next) await setDefaultFor(userId, next._id); // default delete hua to sabse naya default ban jata hai
  }
  res.json({ success: true, addresses: await sorted(userId) });
});

// PATCH /api/addresses/:id/default
export const makeDefault = wrap(async (req, res) => {
  const userId = meId(req);
  if (!isId(req.params.id)) return fail(res, 400, "Galat address ID");
  const exists = await Address.exists({ _id: req.params.id, user: userId });
  if (!exists) return fail(res, 404, "Address nahi mila");
  await setDefaultFor(userId, req.params.id);
  res.json({ success: true, addresses: await sorted(userId) });
});

async function setDefaultFor(userId, id) {
  await Address.updateMany({ user: userId, _id: { $ne: id }, isDefault: true }, { $set: { isDefault: false } });
  await Address.updateOne({ _id: id, user: userId }, { $set: { isDefault: true } });
}

// ---------- Order controller ke liye helper ----------
// Order banate waqt:  const shipping = await resolveShippingAddress(req.user._id, req.body.addressId);
// Ye address ki ek COPY (snapshot) deta hai, taaki baad mein address edit/delete hone par purana order na badle.
export async function resolveShippingAddress(userId, addressId) {
  if (!isId(addressId)) return null;
  const a = await Address.findOne({ _id: addressId, user: userId }).lean();
  if (!a) return null;
  const { _id, user, createdAt, updatedAt, __v, isDefault, ...snapshot } = a;
  return { ...snapshot, addressId: String(_id) };
}
