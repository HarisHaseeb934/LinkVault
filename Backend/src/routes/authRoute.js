import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { requireAuth } from "../middlewares/authHandler.js";

const router = Router();

router.route("/api/auth/sign_up").post(authController.userSignUp);
router.route("/api/auth/sign_in").post(authController.userSignIn);
router.route("/api/auth/logout").post(authController.userLogout);
router
  .route("/api/auth/logout_active_sessions")
  .post(requireAuth, authController.userLogoutActiveSessions);
router.route("/api/auth/github").get(authController.getGithubPage);
router.route("/github/callback").get(authController.getGithubCallBack);

router.route("/api/auth/forgot_password").post(authController.forgotPassword);
router.route("/api/auth/otp_verify").get(authController.verifyOtp);
router.route("/api/auth/change_password").post(authController.changePassword);

export default router;
