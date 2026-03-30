const dotenv = require("dotenv");
dotenv.config();

const bcrypt = require("bcryptjs");
const { connectDb } = require("./config/db");
const { User } = require("./models/User");
const { Product } = require("./models/Product");
const { Order } = require("./models/Order");

async function seed() {
  await connectDb(process.env.MONGO_URI);

  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

  const sellerPassword = await bcrypt.hash("seller123", 10);
  const customerPassword = await bcrypt.hash("customer123", 10);
  const adminPassword = await bcrypt.hash("admin123", 10);

  const seller = await User.create({
    name: "Demo Farmer",
    email: "seller@agromart.com",
    passwordHash: sellerPassword,
    role: "farmer",
    upiId: "santhoshelumalai@okicici"
  });

  await User.create({
    name: "Demo Customer",
    email: "customer@agromart.com",
    passwordHash: customerPassword,
    role: "customer"
  });

  await User.create({
    name: "Admin",
    email: "admin@agromart.com",
    passwordHash: adminPassword,
    role: "admin"
  });

  const products = [
    {
      name: "Fresh Tomatoes (1kg)",
      price: 40,
      description: "Farm fresh tomatoes, perfect for curries and salads.",
      category: "Vegetables",
      quantity: 120,
      location: "Pune",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Organic Potatoes (1kg)",
      price: 35,
      description: "Clean, organic potatoes from local farms.",
      category: "Vegetables",
      quantity: 200,
      location: "Nashik",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Alphonso Mangoes (dozen)",
      price: 650,
      description: "Premium Alphonso mangoes (seasonal).",
      category: "Fruits",
      quantity: 40,
      location: "Ratnagiri",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Bananas (1 dozen)",
      price: 60,
      description: "Naturally ripened bananas.",
      category: "Fruits",
      quantity: 90,
      location: "Jalgaon",
      imageUrl: "backend/uploads/img_1773844065973_a33ae435417c88.jpg",
      status: "approved"
    },
    {
      name: "Basmati Rice (5kg)",
      price: 520,
      description: "Long-grain basmati rice with rich aroma.",
      category: "Grains",
      quantity: 75,
      location: "Punjab",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Turmeric Powder (500g)",
      price: 180,
      description: "Pure turmeric, bright color and strong flavor.",
      category: "Spices",
      quantity: 60,
      location: "Sangli",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Cow Milk (1L)",
      price: 62,
      description: "Fresh cow milk delivered daily.",
      category: "Dairy",
      quantity: 50,
      location: "Pune",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Sunflower Seeds (1kg)",
      price: 210,
      description: "High quality seeds for sowing.",
      category: "Seeds",
      quantity: 45,
      location: "Indore",
      imageUrl: "",
      status: "approved"
    },
    {
      name: "Yougard (1L)",
      price: 40,
      description: " fresh yougard, perfect for buttermilk.",
      category: "Dairy",
      quantity: 120,
      location: "Pune",
      imageUrl: "",
      status: "approved"
    }
  ];

  await Product.insertMany(products.map((p) => ({ ...p, sellerId: seller._id })));

  // eslint-disable-next-line no-console
  console.log("Seed complete.");
  // eslint-disable-next-line no-console
  console.log("Farmer: seller@agromart.com / seller123 (UPI: farmer@upi)");
  // eslint-disable-next-line no-console
  console.log("Customer: customer@agromart.com / customer123");
  // eslint-disable-next-line no-console
  console.log("Admin: admin@agromart.com / admin123");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });

