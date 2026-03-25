const dotenv = require("dotenv");
dotenv.config();

const { createApp } = require("./app");
const { connectDb } = require("./config/db");

async function main() {
  await connectDb(process.env.MONGO_URI);

  const app = createApp();
  const port = process.env.PORT || 5000;

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`AgroMart API running on port ${port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", err);
  process.exit(1);
});

