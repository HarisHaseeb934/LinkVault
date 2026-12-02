import {Router} from 'express'
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middlewares/authHandler.js';

const router = Router();

router.route('/api/auth/sign_up').post(authController.userSignUp)
router.route('/api/auth/sign_in').post(authController.userSignIn)
router.route('/api/auth/logout').post(authController.userLogout)
router.route('/api/auth/logout_active_sessions').post(requireAuth,authController.userLogoutActiveSessions)

export default router