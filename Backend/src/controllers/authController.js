import { z } from "zod";
import crypto from "crypto";
import { signInSchema, signUpSchema } from "../validators/authSchema.js";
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
  getOauthUser,
  linkOauth,
  setCookies,
  verifyRefreshToken,
} from "../services/authServices.js";
import Oauth from "../models/oauthModel.js";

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

export {
  userSignUp,
  userSignIn,
  userLogout,
  userLogoutActiveSessions,
  getGithubPage,
  getGithubCallBack,
};
