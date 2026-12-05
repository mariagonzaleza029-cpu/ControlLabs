import { Router } from 'express';
import { EnvironmentController } from '../Controllers/environment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateEnvironmentIdParameter,
  validateEnvironmentPayload,
  validateEnvironmentSearchQuery,
  validateEnvironmentStatusPayload,
  validateEnvironmentUpdatePayload
} from '../middlewares/validateEnvironment.middleware';

const router = Router();

router.use(authenticate);

router.get(
  '/search',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateEnvironmentSearchQuery,
  EnvironmentController.getEnvironmentsByFilter
);
router.post(
  '/',
  authorize('ADMIN'),
  validateEnvironmentPayload,
  EnvironmentController.createEnvironment
);
router.get(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateEnvironmentIdParameter,
  EnvironmentController.getEnvironmentById
);
router.patch(
  '/:id',
  authorize('ADMIN'),
  validateEnvironmentIdParameter,
  validateEnvironmentUpdatePayload,
  EnvironmentController.updateEnvironment
);
router.patch(
  '/:id/status',
  authorize('ADMIN', 'GUARDA'),
  validateEnvironmentIdParameter,
  validateEnvironmentStatusPayload,
  EnvironmentController.changeEnvironmentStatus
);

export default router;