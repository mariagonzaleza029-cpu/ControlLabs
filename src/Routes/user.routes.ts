import { Router } from 'express';
import { UserController } from '../Controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {validateChangePasswordPayload,validateUserIdParameter,validateUserPayload,validateUserSearchQuery,validateUserStatusPayload,validateUserUpdatePayload
} from '../middlewares/validateUser.middleware';

const router = Router();

router.use(authenticate);
router.get(
  '/search',
  authorize('ADMIN', 'GUARDA'),
  validateUserSearchQuery,
  UserController.getUsersByFilter
);
router.patch(
  '/me/password',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateChangePasswordPayload,
  UserController.changeOwnPassword
);
router.post('/', authorize('ADMIN'), validateUserPayload, UserController.createUser);
router.get(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateUserIdParameter,
  UserController.getUserById
);
router.patch(
  '/:id',
  authorize('ADMIN'),
  validateUserIdParameter,
  validateUserUpdatePayload,
  UserController.updateUser
);
router.patch(
  '/:id/status',
  authorize('ADMIN'),
  validateUserIdParameter,
  validateUserStatusPayload,
  UserController.changeUserStatus
);

export default router;