import { z } from "zod";
import Session from "../models/sessionModel.js";
import ApiResponse from "../utils/ApiResponse.js";
import AppError from "../utils/AppError.js";
import { changePassSchema } from "../validators/userSchema.js";
import User from "../models/userModel.js";

const userActiveSessions = async (req, res) => {
  const { userId } = req.user;
  const sessions = await Session.countDocuments({ user: userId });
  if (!sessions) {
    throw new AppError("Session expired or not found", 404);
  }
  res.status(200).json(new ApiResponse(sessions, 200, "Active Sessions"));
};

const userChangePassword = async (req, res) => {
  const result = changePassSchema.safeParse(req.body);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    throw new AppError("Validation Error", 400, errors);
  }

  const user = await User.findById(req.user.userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const isPasswordCorrect = await user.comparePasswords(
    result.data.currentPassword,
  );

  if (!isPasswordCorrect) {
    throw new AppError("Enter correct password", 400);
  }

  user.password = result.data.confirmPassword;
  await user.save();

  res
    .status(200)
    .json(new ApiResponse(null, 200, "Password updated successfully"));
};

export { userActiveSessions, userChangePassword };
