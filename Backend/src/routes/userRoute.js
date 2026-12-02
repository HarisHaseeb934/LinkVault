import {Router} from 'express'
import * as userContoller from '../controllers/userController.js'

const router = Router();

router.route('/api/user/user_active_sessions').get(userContoller.userActiveSessions)
router.route('/api/user/change_password').post(userContoller.userChangePassword)

export default router