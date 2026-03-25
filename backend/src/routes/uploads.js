const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const { auth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname || "").slice(0, 10) || ".jpg";
    const name = `img_${Date.now()}_${Math.random().toString(16).slice(2)}${safeExt}`;
    cb(null, name);
  }
});

const upload = multer({ storage });

router.post(
  "/image",
  auth,
  upload.single("image"),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "Image required" });
    const relativePath = `/uploads/${req.file.filename}`;
    res.json({ path: relativePath });
  })
);

module.exports = router;

