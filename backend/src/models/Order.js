const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    nameSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [OrderItemSchema], default: [] },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      required: true,
      enum: ["pending", "payment_submitted", "paid", "delivered"],
      default: "pending"
    },
    payment: {
      upiId: { type: String, default: "" },
      qrPayload: { type: String, default: "" },
      screenshotUrl: { type: String, default: "" },
      submittedAt: { type: Date }
    }
  },
  { timestamps: true }
);

module.exports = { Order: mongoose.model("Order", OrderSchema) };

