import {
  clearCookies,
  regenerateToken,
  setCookies,
  verifyAccessToken,
} from "../services/authServices.js";
import AppError from "../utils/AppError.js";

export const authHandler = async (req, res, next) => {
  const accessToken = req.cookies?.access_token;
  const refreshToken = req.cookies?.refresh_token;

  req.user = null;

  if (!accessToken && !refreshToken) {
    return next();
  }

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      req.user = decoded;
      return next();
    } catch (error) {
      if (error.name !== "TokenExpiredError") {
        clearCookies(res);
        return next();
      }
    }
  }

  if (refreshToken) {
    try {
      const { user, at, rt } = await regenerateToken(refreshToken);
      req.user = user;
      setCookies(res, at, rt);
      return next();
    } catch (error) {
      clearCookies(res);
      return next();
    }
  }

  return next();
};

export const requireAuth = (req, res, next) => {
  if (!req.user) {
    throw new AppError("Unauthorized, Please login", 401);
  }
  return next();
};
