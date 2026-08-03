import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please add your MONGODB_URI to .env.local");
}

// Just like before, we cache the connection on the global object so
// that Next.js's constant hot-reloading in development doesn't open
// a fresh database connection every single time we save a file.
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "oss-tracker",
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;