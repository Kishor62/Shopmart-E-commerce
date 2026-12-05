// Admin ke naye routes. routes/index.js mein ye mount hota hai:
//   router.use("/admin", protect, restrictTo("admin"), adminRoutes);
// Isliye yahan har route pehle se admin-only hai (backend par check, sirf frontend par nahi).
//
// Install:  npm i multer
import { Router } from "express";
import * as admin from "../controllers/adminController.js";
import { uploadImage, publicUrl } from "../middleware/upload.js";

const router = Router();

// ---------------- Dashboard ----------------
router.get("/stats", admin.stats);

// ---------------- Users ----------------
router.get("/users", admin.listUsers);
router.get("/users/:id", admin.getUser);
router.patch("/users/:id", admin.updateUser);
router.delete("/users/:id", admin.deleteUser);

// ---------------- Categories (create pehle se POST /categories par hai) ----------------
router.patch("/categories/:id", admin.updateCategory);
router.delete("/categories/:id", admin.deleteCategory);

// ---------------- Coupons ----------------
router.get("/coupons", admin.listCoupons);
router.post("/coupons", admin.createCoupon);
router.patch("/coupons/:id", admin.updateCoupon);
router.delete("/coupons/:id", admin.deleteCoupon);

// ---------------- Settings ----------------
router.get("/settings", admin.getAdminSettings);
router.patch("/settings", admin.updateAdminSettings);

// ---------------- Image upload (product / banner / category images) ----------------
router.post("/upload", uploadImage("image"), (req, res) => {
  res.json({ success: true, url: publicUrl(req, req.file) });
});

export default router;
