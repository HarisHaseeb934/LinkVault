import mongoose from "mongoose";

const linksSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    tags: {
      type: [String],
      default: []
    },
    note: {
      type: String,
    },
    isFavorite: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true },
);

const Link = mongoose.model("Link", linksSchema);

export default Link;
