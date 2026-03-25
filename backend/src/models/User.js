const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ["farmer", "customer", "admin"] },
    upiId: { type: String, trim: true },
    isBlocked: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

module.exports = { User: mongoose.model("User", UserSchema) };

