// Logged-in user ke apne account ke naye routes.
// routes/index.js mein mount hota hai:  router.use("/account", protect, accountRoutes);
// Isliye yahan har route par login pehle se zaroori hai, aur user sirf apna hi data badal sakta hai.
import { Router } from "express";
import { uploadImage } from "../middleware/upload.js";
import * as account from "../controllers/accountController.js";

const router = Router();

router.post("/avatar", uploadImage("image"), account.uploadAvatar);
router.patch("/addresses/:id", account.updateAddress);

export default router;
