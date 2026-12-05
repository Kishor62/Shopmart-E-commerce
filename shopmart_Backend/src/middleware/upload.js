// Image upload ek hi jagah: admin ki product/banner images aur user ki profile picture dono yahin se.
// Install:  npm i multer
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

export const UPLOAD_DIR = path.resolve("uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif" };

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // Extension user ke file-name se nahi, verified mimetype se lo
    filename: (_req, file, cb) => cb(null, crypto.randomBytes(10).toString("hex") + EXT[file.mimetype]),
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => (EXT[file.mimetype] ? cb(null, true) : cb(new Error("Sirf png, jpg, webp ya gif image allowed hai"))),
});

// Middleware: multipart se ek image lo (field ka naam `field`). Galti par saaf message ke saath 400.
export const uploadImage = (field = "image") => (req, res, next) =>
  upload.single(field)(req, res, (err) => {
    if (err) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "Image 3MB se choti honi chahiye" : err.message;
      return res.status(400).json({ success: false, message: msg });
    }
    if (!req.file) return res.status(400).json({ success: false, message: "Image nahi mili" });
    next();
  });

export const publicUrl = (req, file) => `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
