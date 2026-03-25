const express = require("express");

const { Product } = require("../models/Product");
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

router.get(
  "/",
  auth,
  asyncHandler(async (req, res) => {
    const { q, category, location, minPrice, maxPrice } = req.query;

    const filter = {};
    const role = req.user?.role;
    if (role === "customer") {
      filter.status = "approved";
    } else if (role === "farmer") {
      if (req.query.mine === "1") filter.sellerId = req.user._id;
    }

    if (category) filter.category = category;
    if (location) filter.location = new RegExp(String(location), "i");

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (q) {
      const re = new RegExp(String(q), "i");
      filter.$or = [{ name: re }, { description: re }, { category: re }, { location: re }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ products });
  })
);

router.get(
  "/:id",
  auth,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    const role = req.user?.role;
    if (role === "customer" && product.status !== "approved") {
      return res.status(404).json({ message: "Product not found" });
    }
    if (role === "farmer" && String(product.sellerId) !== String(req.user._id) && product.status !== "approved") {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ product });
  })
);

router.post(
  "/",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const { name, price, description, category, quantity, location, imageUrl } = req.body || {};
    if (!name || price == null || quantity == null) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const product = await Product.create({
      sellerId: req.user._id,
      name,
      price,
      description: description || "",
      category: category || "General",
      quantity,
      location: location || "",
      imageUrl: imageUrl || "",
      status: "pending"
    });

    res.status(201).json({ product });
  })
);

router.put(
  "/:id",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (String(product.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You do not own this product" });
    }

    const allowed = ["name", "price", "description", "category", "quantity", "location", "imageUrl"];
    for (const key of allowed) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) {
        product[key] = req.body[key];
      }
    }

    if (product.status === "rejected") {
      product.status = "pending";
      product.rejectionReason = "";
      product.reviewedAt = undefined;
      product.reviewedBy = undefined;
    }
    await product.save();
    res.json({ product });
  })
);

router.delete(
  "/:id",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (String(product.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You do not own this product" });
    }

    await product.deleteOne();
    res.json({ ok: true });
  })
);

module.exports = router;

