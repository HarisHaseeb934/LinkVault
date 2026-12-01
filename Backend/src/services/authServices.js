import {
  ACCESS_TOKEN_EXPIREIN,
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_EXPIREIN,
  REFRESH_TOKEN_MAX_AGE,
} from "../constant.js";
import Session from "../models/sessionModel.js";
import User from "../models/userModel.js";
import AppError from "../utils/AppError.js";

import jwt from "jsonwebtoken";

export const createAccessToken = (payload) => {
  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIREIN,
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
};

export const createRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIREIN,
  });
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
};

export const baseConfig = {
  httpOnly: true,
  secure: process.env.ENV === "production",
};

export const setCookies = (res, at, rt) => {
  res.cookie("access_token", at, {
    ...baseConfig,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
  res.cookie("refresh_token", rt, {
    ...baseConfig,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
};

export const clearCookies = (res) => {
  res.clearCookie("access_token", baseConfig);
  res.clearCookie("refresh_token", baseConfig);
};

export const regenerateToken = async (refreshToken) => {
  const decoded = verifyRefreshToken(refreshToken);

  const session = await Session.findById(decoded.sessionId);

  if (!session) {
    throw new AppError("Invalid Session", 404);
  }

  if (session.refreshToken !== refreshToken) {
    await session.findByIdAndDelete(session._id);
    throw new AppError("Invalid Refresh Token", 404);
  }

  const user = await User.findById(session.user);

  if (!user) {
    await session.findByIdAndDelete(session._id);
    throw new AppError("User not found", 404);
  }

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
  session.expireAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE);
  await session.save();

  return {
    user: {
      userId: user._id,
      name: user.name,
      email: user.email,
      sessionId: session._id,
    },
    at,
    rt,
  };
};
