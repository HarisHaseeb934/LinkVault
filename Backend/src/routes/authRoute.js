import {Router} from 'express'
import * as authController from '../controllers/authController.js';

const router = Router();

router.route('/api/auth/sign_up').post(authController.userSignUp)

export default router