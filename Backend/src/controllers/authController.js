import { z } from "zod";
import { signInSchema, signUpSchema } from "../validators/authSchema.js";
import AppError from "../utils/AppError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/userModel.js";
import Session from "../models/sessionModel.js";
import { REFRESH_TOKEN_MAX_AGE } from "../constant.js";
import {
  clearCookies,
  createAccessToken,
  createRefreshToken,
  setCookies,
  verifyRefreshToken,
} from "../services/authServices.js";

const userSignUp = async (req, res) => {
  const result = signUpSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    console.log(error)
    throw new AppError("Sign Up Validation Error", 400, error.fieldErrors);
  }
  const { name, email, password } = result.data;
  const userWithEmailExists = await User.findOne({ email });
  if (userWithEmailExists) {
    throw new AppError("User with This Email Already Exists", 400);
  }

  const user = await User.create({ name, email, password });

  if (!user) {
    throw new AppError("User did not Register Properly, Please Try Again", 404);
  }

  const session = await Session.create({
    user: user._id,
    refreshToken: "temp",
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip,
    expireAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
  });

  const at = createAccessToken({
    userId: user._id,
    name: user.name,
    email: user.email,
    sessionId: session._id,
  });

  const rt = createRefreshToken({
    sessionId: session._id,
  });

  session.refreshToken = rt;
  await session.save();

  setCookies(res, at, rt);

  res.status(201).json(
    new ApiResponse(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        sessionId: session._id,
      },
      201,
      "User Created Successfully",
    ),
  );
};

const userSignIn = async (req, res) => {
  const result = signInSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Sign Up Validation Error ", 400, error.fieldErrors);
  }

  const user = await User.findOne({ email: result.data.email });

  if (!user) {
    throw new AppError("User not Found", 400);
  }

  const isPasswordCorrect = await user.comparePasswords(result.data.password);

  if (!isPasswordCorrect) {
    throw new AppError("Invalid Email or Password", 404);
  }

  const session = await Session.create({
    user: user._id,
    refreshToken: "temp",
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip,
    expireAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
  });

  const at = createAccessToken({
    userId: user._id,
    name: user.name,
    email: user.email,
    sessionId: session._id,
  });

  const rt = createRefreshToken({
    sessionId: session._id,
  });

  session.refreshToken = rt;
  await session.save();

  setCookies(res, at, rt);

  res.status(200).json(
    new ApiResponse(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        sessionId: session._id,
      },
      200,
      "Logged in successfully",
    ),
  );
};

const userLogout = async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  try {
    const decoded = verifyRefreshToken(refreshToken);
    if (decoded) {
      await Session.findByIdAndDelete(decoded.sessionId);
    }
  } catch (error) {}
  clearCookies(res);
  res.status(200).json(new ApiResponse(null, 200, "Log out successfully"));
};

const userLogoutActiveSessions = async (req, res) => {
  await Session.deleteMany({ user: req.user.userId });
  clearCookies(res);
  res
    .status(200)
    .json(new ApiResponse(null, 200, "Logout from all sessions Successfully"));
};

export { userSignUp, userSignIn, userLogout, userLogoutActiveSessions };
