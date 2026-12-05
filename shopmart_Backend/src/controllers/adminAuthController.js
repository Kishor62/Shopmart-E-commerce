import crypto from "crypto";
import mongoose from "mongoose";
import * as auth from "./authController.js";

// Admin signup: sirf tab chalta hai jab request mein sahi ADMIN_SIGNUP_CODE ho (.env mein set karo, kam se kam 8 akshar).
const sha256 = (v) => crypto.createHash("sha256").update(v).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha256(String(a)), sha256(String(b)));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const adminCodeGate = (req, res, next) => {
  const expected = process.env.ADMIN_SIGNUP_CODE;
  if (!expected || expected.length < 8) {
    return res.status(503).json({ success: false, message: "Admin signup abhi band hai." });
  }
  const given = req.body?.adminCode;
  if (typeof given !== "string" || !safeEqual(given.trim(), expected)) {
    return res.status(403).json({ success: false, message: "Admin access code galat hai." });
  }
  delete req.body.adminCode; // registerSchema / register controller tak code na pahunche
  next();
};

export const registerAdmin = (req, res, next) => {
  const email = String(req.body?.email || "").trim();
  // Normal register chalne do; sirf kamyab (status < 400) hone par role admin karo.
  res.on("finish", async () => {
    if (res.statusCode >= 400 || !email) return;
    try {
      await mongoose.models.User.updateOne({ email: new RegExp(`^${escapeRegex(email)}$`, "i") }, { $set: { role: "admin" } });
    } catch (e) {
      console.error("admin promote failed:", e.message);
    }
  });
  return auth.register(req, res, next);
};
