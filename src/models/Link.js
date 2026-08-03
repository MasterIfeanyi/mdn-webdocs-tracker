import mongoose from "mongoose";

const LinkSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    tags: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Tag",
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Link || mongoose.model("Link", LinkSchema);