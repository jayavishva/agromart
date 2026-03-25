const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const uploadRoutes = require("./routes/uploads");
const orderRoutes = require("./routes/orders");
const adminRoutes = require("./routes/admin");
const { auth } = require("./middleware/auth");
const { notFound, errorHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || true,
      credentials: false
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.get("/api/me", auth, (req, res) => res.json({ user: req.user }));

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/uploads", uploadRoutes);
  app.use("/api/orders", orderRoutes);
  app.get("/api/seller/orders", auth, (req, res, next) => {
    req.url = "/seller";
    orderRoutes(req, res, next);
  });
  app.get("/api/farmer/orders", auth, (req, res, next) => {
    req.url = "/seller";
    orderRoutes(req, res, next);
  });
  app.use("/api/admin", adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

