import mongoose from "mongoose";
import argon2 from "argon2";

const otpSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    token: {
      type: String,
      required: true,
      index: true,
    },
    attempts: {
      type: Number,
      required: true,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// otpSchema.pre("save", async function () {
//   if (!this.isModified("token")) return;
//   this.token = await argon2.hash(this.token);
// });

// otpSchema.methods.compareToken = async function (token) {
//   return argon2.verify(this.token, token);
// };

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
