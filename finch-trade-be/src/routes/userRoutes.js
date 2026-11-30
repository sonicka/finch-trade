import { Router } from 'express';
import {
  getUserFromDB,
  signUp,
  login,
  editUser,
  requestPasswordReset,
  resetPassword,
} from '../controllers/userController.js';
import { requireAuth } from '../../middleware/auth.js';
import {
  loginRateLimit,
  passwordResetRateLimit,
  signUpRateLimit,
} from '../../middleware/rateLimits.js';
const router = Router();

router.post('/signup', signUpRateLimit, signUp);
router.post('/login', loginRateLimit, login);
router.post('/forgot-password', passwordResetRateLimit, requestPasswordReset);
router.post('/reset-password', passwordResetRateLimit, resetPassword);

// :userId identifies whose profile to view, e.g. when looking at a
// potential trader's public info - any logged-in user can view it
router.get('/:userId', requireAuth, getUserFromDB);

// only allow editing your own user
router.post('/:userId', requireAuth, editUser);

export default router;
