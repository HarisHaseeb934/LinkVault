import { Router } from "express";
import * as userContoller from "../controllers/userController.js";
import { uploadToTemp } from "../utils/multerSetup.js";

const router = Router();

router
  .route("/api/user/user_active_sessions")
  .get(userContoller.userActiveSessions);
router
  .route("/api/user/change_password")
  .post(userContoller.userChangePassword);
router
  .route("/api/user/update_profile")
  .post(uploadToTemp.single("file"), userContoller.userUpdateProfile);
router.route("/api/user/getMe").get(userContoller.getMe);

export default router;
