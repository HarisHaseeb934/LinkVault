import {Router} from 'express'
import * as authController from '../controllers/authController.js';

const router = Router();

router.route('/api/auth/sign_up').post(authController.userSignUp)
router.route('/api/auth/sign_in').post(authController.userSignIn)
router.route('/api/auth/logout').get(authController.userLogout)

export default router