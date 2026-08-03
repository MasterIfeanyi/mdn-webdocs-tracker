import mongoose from "mongoose";

const TagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  description: {
    type: String,
    default: "",
  },
});

// This line prevents Mongoose from redefining the model every time
// Next.js hot-reloads a file during development, which would otherwise
// throw an "OverwriteModelError".
export default mongoose.models.Tag || mongoose.model("Tag", TagSchema);