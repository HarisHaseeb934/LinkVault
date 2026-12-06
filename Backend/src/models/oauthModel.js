import mongoose from "mongoose";

const oauthSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      required: true,
      enum: ["google", "github"],
    },
    providerId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const Oauth = mongoose.model("Oauth", oauthSchema);

export default Oauth;
