// routes/index.js mein:  router.use("/geo", geoRoutes);   (public: guest bhi location chun sakta hai)
import { Router } from "express";
import * as geo from "../controllers/geoController.js";

const router = Router();
router.use(geo.geoLimiter);
router.get("/search", geo.search);
router.get("/reverse", geo.reverse);
router.get("/pincode/:pin", geo.pincode);
export default router;
