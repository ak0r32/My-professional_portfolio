import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticate, refreshTokenMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { userRegisterSchema, userLoginSchema } from '../utils/validation';

const router = Router();

// Public routes
router.post('/register', validateRequest(userRegisterSchema), AuthController.register);
router.post('/login', validateRequest(userLoginSchema), AuthController.login);

// Protected routes
router.post('/logout', authenticate, AuthController.logout);
router.get('/profile', authenticate, AuthController.getProfile);
router.post('/refresh', refreshTokenMiddleware, AuthController.refreshTokens);

export default router;