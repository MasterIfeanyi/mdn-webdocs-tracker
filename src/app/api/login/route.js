import connectToDatabase from "@/lib/mongoose";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function POST(request) {
  await connectToDatabase();

  const { username, password } = await request.json();

  if (!username || !password) {
    return Response.json(
      { error: "Username and password are required" },
      { status: 400 }
    );
  }

  const user = await User.findOne({ username });

  if (!user) {
    // Deliberately vague error message. We don't say "user not found"
    // specifically, that would let someone probe which usernames exist
    // just by trying different ones and watching the error change.
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  // Create a signed token proving this browser is logged in as this user.
  // Expires in 7 days, after that you'd need to log in again.
  const token = jwt.sign({ userId: user._id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  const cookieStore = await cookies();
  cookieStore.set("admin_token", token, {
    httpOnly: true, // JavaScript in the browser can't read this cookie, only the server can, protects against certain attacks
    secure: process.env.NODE_ENV === "production", // only sent over HTTPS once deployed
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days, in seconds
    path: "/",
  });

  return Response.json({ message: "Logged in" });
}