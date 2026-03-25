const express = require("express");

const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const { asyncHandler } = require("../utils/asyncHandler");
const { Order } = require("../models/Order");
const { Product } = require("../models/Product");
const { User } = require("../models/User");
const { buildUpiPayload } = require("../utils/upi");

const router = express.Router();

router.post(
  "/",
  auth,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart items required" });
    }

    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: "One or more products not found" });
    }

    const sellerIds = new Set(products.map((p) => String(p.sellerId)));
    if (sellerIds.size !== 1) {
      return res.status(400).json({ message: "Checkout supports one farmer per order" });
    }
    const sellerId = [...sellerIds][0];

    const seller = await User.findById(sellerId);
    if (!seller || seller.role !== "farmer" || !seller.upiId) {
      return res.status(400).json({ message: "Farmer UPI not available" });
    }

    const normalized = [];
    let total = 0;
    for (const item of items) {
      const product = products.find((p) => String(p._id) === String(item.productId));
      const qty = Number(item.qty || 1);
      if (!Number.isFinite(qty) || qty < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      if (product.quantity < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
      normalized.push({
        productId: product._id,
        nameSnapshot: product.name,
        priceSnapshot: product.price,
        qty
      });
      total += product.price * qty;
    }

    const order = await Order.create({
      customerId: req.user._id,
      sellerId,
      items: normalized,
      totalAmount: total,
      status: "pending",
      payment: {
        upiId: seller.upiId,
        qrPayload: "",
        screenshotUrl: "",
        submittedAt: null
      }
    });

    const qrPayload = buildUpiPayload({
      upiId: seller.upiId,
      payeeName: seller.name,
      amount: total.toFixed(2),
      note: `AgroMartOrder-${order._id}`
    });

    order.payment.qrPayload = qrPayload;
    await order.save();

    res.status(201).json({ order });
  })
);

router.get(
  "/my",
  auth,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ customerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  })
);

router.get(
  "/seller",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  })
);

router.post(
  "/:id/payment",
  auth,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const { screenshotUrl } = req.body || {};
    if (!screenshotUrl) return res.status(400).json({ message: "screenshotUrl is required" });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.customerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    order.payment.screenshotUrl = screenshotUrl;
    order.payment.submittedAt = new Date();
    order.status = "payment_submitted";
    await order.save();

    res.json({ order });
  })
);

router.post(
  "/:id/mark-paid",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (!order.payment?.screenshotUrl) {
      return res.status(400).json({ message: "No payment screenshot submitted yet" });
    }

    order.status = "paid";
    await order.save();
    res.json({ order });
  })
);

router.post(
  "/:id/mark-delivered",
  auth,
  requireRole("farmer"),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (order.status !== "paid") {
      return res.status(400).json({ message: "Order must be paid before delivery" });
    }

    order.status = "delivered";
    await order.save();
    res.json({ order });
  })
);

module.exports = router;

