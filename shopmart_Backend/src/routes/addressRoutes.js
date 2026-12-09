// routes/index.js mein:  router.use("/addresses", protect, addressRoutes);
import { Router } from "express";
import * as addr from "../controllers/addressController.js";

const router = Router();
router.get("/", addr.list);
router.post("/", addr.create);
router.put("/:id", addr.update);
router.patch("/:id/default", addr.makeDefault);
router.delete("/:id", addr.remove);
export default router;
