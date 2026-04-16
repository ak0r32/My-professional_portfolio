import { Router } from 'express';
import { ResourceController } from '../controllers/resourceController';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { resourceCreateSchema, resourceUpdateSchema } from '../utils/validation';
import { upload } from '../utils/fileUpload';

const router = Router();

// Public routes (with optional authentication)
router.get('/', optionalAuthenticate, ResourceController.getResources);
router.get('/statistics', optionalAuthenticate, ResourceController.getStatistics);

// Protected routes (authenticated users)
router.get('/:id', optionalAuthenticate, ResourceController.getResource);
router.get('/:id/download', optionalAuthenticate, ResourceController.downloadResource);

// Admin routes
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  upload.single('file'),
  validateRequest(resourceCreateSchema),
  ResourceController.createResource
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validateRequest(resourceUpdateSchema),
  ResourceController.updateResource
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  ResourceController.deleteResource
);

export default router;