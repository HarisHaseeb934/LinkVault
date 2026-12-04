import { z } from "zod";
import Session from "../models/sessionModel.js";
import ApiResponse from "../utils/ApiResponse.js";
import AppError from "../utils/AppError.js";
import { changePassSchema, updateProfile } from "../validators/userSchema.js";
import User from "../models/userModel.js";
import { uploadOnCloudinary } from "../utils/cloudinarySetup.js";
import mongoose from "mongoose";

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
    throw new AppError("Validation Error", 400, errors.fieldErrors);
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

const userUpdateProfile = async (req, res) => {
  const result = updateProfile.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Validation Error", 400, error.fieldErrors);
  }

  const user = await User.findById(req.user.userId);
  if (!user) {
    throw new AppError("User not Found", 400);
  }

  let resultImage;

  if (req?.file?.path) {
    resultImage = await uploadOnCloudinary(req.file.path);
  }

  user.name = result.data.fullName || user.name;
  user.email = result.data.email || user.email;
  user.avatarUrl = resultImage?.url || user.avatarUrl;

  await user.save();
  console.log(user);
  res.status(200).json("Success");
};

const getMe = async (req, res) => {
  const { userId } = req.user;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("User Id is not Valid", 404);
  }
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new AppError("User not Exists", 404);
  }
  res.status(200).json(new ApiResponse(user, 200, "User Data"));
};

export { userActiveSessions, userChangePassword, userUpdateProfile, getMe };
