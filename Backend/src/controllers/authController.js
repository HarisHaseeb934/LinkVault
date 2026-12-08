import { z } from "zod";
import crypto from "crypto";
import {
  changePasswordSchema,
  emailSchema,
  otpVerificationSchema,
  signInSchema,
  signUpSchema,
} from "../validators/authSchema.js";
import AppError from "../utils/AppError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/userModel.js";
import Session from "../models/sessionModel.js";
import { GITHUB_REDIRECT_URI, REFRESH_TOKEN_MAX_AGE } from "../constant.js";
import {
  clearCookies,
  createAccessToken,
  createRefreshToken,
  createUserWithOauth,
  generateEmailHtml,
  generateLink,
  generateToken,
  getOauthUser,
  linkOauth,
  setCookies,
  verifyRefreshToken,
} from "../services/authServices.js";
import Oauth from "../models/oauthModel.js";
import { sendMail } from "../utils/nodeMailerEmail.js";
import OTP from "../models/otpModel.js";

const userSignUp = async (req, res) => {
  const result = signUpSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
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

const getGithubPage = async (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");
  const rootUrl = "https://github.com/login/oauth/authorize";
  const options = {
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: GITHUB_REDIRECT_URI,
    scope: "read:user user:email",
    state,
  };
  const qs = new URLSearchParams(options);

  const baseConfig = {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
  };

  res.cookie("github_oauth", state, baseConfig);

  res.redirect(`${rootUrl}?${qs.toString()}`);
};

const getGithubCallBack = async (req, res) => {
  const { state, code } = req.query;
  const github_state = req.cookies.github_oauth;

  if (!state || !code || !github_state || github_state !== state) {
    throw new AppError("Authentication Failed, Please Try Again", 400);
  }

  res.clearCookie("github_oauth");

  try {
    const tokenRes = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: GITHUB_REDIRECT_URI,
        }),
      },
    );

    const token = await tokenRes.json();

    if (!token?.access_token || !tokenRes.ok) {
      throw new AppError("Failed to Fetch Github Token", 400);
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        "User-Agent": "NodeJS-App",
      },
    });

    const githubUser = await userRes.json();

    if (!githubUser || !userRes.ok) {
      throw new AppError("User Not Exits on Github", 400);
    }

    let { id, login, name, avatar_url, email } = githubUser;

    if (!email) {
      const emailRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${token.access_token}`,
          "User-Agent": "NodeJS-App",
        },
      });
      const emails = await emailRes.json();

      const primary = emails?.find(
        (email) => email?.verified && email?.primary,
      );
      email = primary?.email || emails?.[0].email;
    }

    let user = await getOauthUser({ email, provider: "github" });

    if (user) {
      if (!user.providerId) {
        await linkOauth(
          { user: user.userId, provider: "github", providerId: id },
          avatar_url,
        );
      }
      user.provider = "github";
      user.providerId = id;
      user.avatarUrl = user.avatarUrl || avatar_url;
    } else {
      user = await createUserWithOauth({
        name: name || login,
        email,
        avatarUrl: avatar_url,
        provider: "github",
        providerId: id,
      });
    }

    const session = await Session.create({
      user: user.userId,
      refreshToken: "temp",
      userAgent: req.header("user-agent"),
      ipAddress: req.ip,
      expireAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
    });

    if (!session) {
      throw new AppError("Authentication Failed, Please Try Again", 400);
    }

    const at = createAccessToken({
      userId: user.userId,
      name: user.name,
      email: user.email,
      sessionId: session._id,
    });

    const rt = createRefreshToken({ sessionId: session._id });
    session.refreshToken = rt;
    await session.save();

    setCookies(res, at, rt);

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  } catch (error) {
    throw new AppError("Authentication Failed, Please Try Again", 400);
  }
};

const forgotPassword = async (req, res) => {
  const result = emailSchema.safeParse(req.body.email);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Validation Error", 400, error.formErrors);
  }

  const user = await User.findOne({ email: result.data });
  if (!user) {
    throw new ApiResponse(null, 200);
  }
  const token = generateToken();
  const link = generateLink(token, user.email);
  const html = generateEmailHtml(token, link);
  const otp = await OTP.create({
    user: user._id,
    token,
    expiresAt: new Date(Date.now() + 2 * 60 * 1000),
  });
  await sendMail({ to: user.email, subject: "Forgot Password", html });

  res.status(200).json(new ApiResponse(null, 200, "success"));
};

const verifyOtp = async (req, res) => {
  const result = otpVerificationSchema.safeParse(req.query);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    throw new AppError("Validation Error", 400, errors.fieldErrors);
  }
  const user = await User.findOne({ email: result.data.email });

  if (!user) {
    return res.redirect(`${process.env.FRONTEND_URL}/change-password`);
  }

  const token = await OTP.findOne({ user: user._id, token: result.data.token });

  if (!token) {
    return res.redirect(`${process.env.FRONTEND_URL}/change-password`);
  }

  const isValidToken = new Date(Date.now()) <= token.expiresAt;

  if (!isValidToken) {
    return res.redirect(`${process.env.FRONTEND_URL}/change-password`);
  }

  if (result.data.source === "otp") {
    return res.status(200).json(new ApiResponse({ token: token.token }, 200));
  }

  res.redirect(
    `${process.env.FRONTEND_URL}/change-password?token=${result.data.token}`,
  );
};

const changePassword = async (req, res) => {
  const result = changePasswordSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Validation Error", 400, error.fieldErrors);
  }

  const token = await OTP.findOne({ token: result.data.token });
  if (!token) {
    throw new AppError("TokenExpired", 400);
  }

  const isTokenValid = token.expiresAt >= new Date(Date.now());

  if (!isTokenValid) {
    throw new AppError("TokenExpired", 400);
  }

  const user = await User.findById(token.user);
  if (!user) {
    throw new AppError("Relevant User Not Exists", 400);
  }

  user.password = result.data.newPassword;
  await user.save();

  await OTP.findByIdAndDelete(token._id);
  res.status(200).json({ data: result.data });
};

export {
  userSignUp,
  userSignIn,
  userLogout,
  userLogoutActiveSessions,
  getGithubPage,
  getGithubCallBack,
  forgotPassword,
  verifyOtp,
  changePassword,
};
