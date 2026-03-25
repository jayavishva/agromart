const express = require("express");

const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const { asyncHandler } = require("../utils/asyncHandler");
const { User } = require("../models/User");
const { Product } = require("../models/Product");
const { Order } = require("../models/Order");

const router = express.Router();

async function approveProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  product.status = "approved";
  product.reviewedAt = new Date();
  product.reviewedBy = req.user._id;
  product.rejectionReason = "";
  await product.save();
  res.json({ product });
}

async function rejectProduct(req, res) {
  const { reason } = req.body || {};
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  product.status = "rejected";
  product.reviewedAt = new Date();
  product.reviewedBy = req.user._id;
  product.rejectionReason = String(reason || "Rejected by admin").slice(0, 200);
  await product.save();
  res.json({ product });
}

router.get(
  "/users",
  auth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).limit(200);
    res.json({ users });
  })
);

router.post(
  "/block-user/:id",
  auth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: "Cannot block yourself" });
    }
    user.isBlocked = true;
    await user.save();
    const safe = await User.findById(user._id).select("-passwordHash");
    res.json({ user: safe });
  })
);

router.post(
  "/unblock-user/:id",
  auth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = false;
    await user.save();
    const safe = await User.findById(user._id).select("-passwordHash");
    res.json({ user: safe });
  })
);

router.delete(
  "/delete-user/:id",
  auth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }
    await user.deleteOne();
    res.json({ ok: true });
  })
);

router.get(
  "/products",
  auth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).limit(500);
    res.json({ products });
  })
);

router.get(
  "/products/pending",
  auth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const products = await Product.find({ status: "pending" }).sort({ createdAt: -1 }).limit(500);
    res.json({ products });
  })
);

router.post(
  "/products/:id/approve",
  auth,
  requireRole("admin"),
  asyncHandler(approveProduct)
);

router.post(
  "/products/:id/reject",
  auth,
  requireRole("admin"),
  asyncHandler(rejectProduct)
);

router.get(
  "/orders",
  auth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(500);
    res.json({ orders });
  })
);

router.post(
  "/approve-product/:id",
  auth,
  requireRole("admin"),
  asyncHandler(approveProduct)
);

router.post(
  "/reject-product/:id",
  auth,
  requireRole("admin"),
  asyncHandler(rejectProduct)
);

module.exports = router;

