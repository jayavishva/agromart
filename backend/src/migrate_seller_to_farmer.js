const dotenv = require("dotenv");
dotenv.config();

const { connectDb } = require("./config/db");
const { User } = require("./models/User");

async function run() {
  await connectDb(process.env.MONGO_URI);

  const res = await User.updateMany({ role: "seller" }, { $set: { role: "farmer" } });
  // eslint-disable-next-line no-console
  console.log(`Updated ${res.modifiedCount || res.nModified || 0} user(s) from seller -> farmer`);
  process.exit(0);
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

