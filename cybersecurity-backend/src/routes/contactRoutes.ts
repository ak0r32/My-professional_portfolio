import { Router } from 'express';
import { ContactController } from '../controllers/contactController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/send', ContactController.sendMessage);

// Admin routes (protected)
router.get('/statistics', authenticate, ContactController.getStatistics);

export default router;