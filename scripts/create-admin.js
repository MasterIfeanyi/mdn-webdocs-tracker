const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: ".env.local" });

async function main() {
  const username = process.argv[2];
  const password = process.argv[3];

  if (!username || !password) {
    console.log("Usage: node scripts/create-admin.js <username> <password>");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: "oss-tracker" });

  const UserSchema = new mongoose.Schema({
    username: String,
    passwordHash: String,
  });
  const User = mongoose.models.User || mongoose.model("User", UserSchema);

  const passwordHash = await bcrypt.hash(password, 10);

  await User.create({ username, passwordHash });

  console.log(`Admin user "${username}" created.`);
  process.exit(0);
}

main();