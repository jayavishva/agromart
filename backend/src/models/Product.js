const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: "" },
    category: { type: String, default: "General", index: true },
    quantity: { type: Number, required: true, min: 0 },
    location: { type: String, default: "", index: true },
    imageUrl: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    reviewedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = { Product: mongoose.model("Product", ProductSchema) };

