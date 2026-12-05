import { Router } from 'express';
import { ComputerController } from '../Controllers/computer.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {validateComputerIdParameter,validateComputerMovePayload,validateComputerPayload,validateComputerSearchQuery,validateComputerStatusPayload,validateComputerUpdatePayload} from '../middlewares/validateComputer.middleware';

const router = Router();

router.use(authenticate);

router.get(
  '/search',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateComputerSearchQuery,
  ComputerController.getComputersByFilter
);
router.post('/', authorize('ADMIN'), validateComputerPayload, ComputerController.createComputer);
router.get(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateComputerIdParameter,
  ComputerController.getComputerById
);
router.patch(
  '/:id',
  authorize('ADMIN'),
  validateComputerIdParameter,
  validateComputerUpdatePayload,
  ComputerController.updateComputer
);
router.patch(
  '/:id/status',
  authorize('ADMIN', 'GUARDA'),
  validateComputerIdParameter,
  validateComputerStatusPayload,
  ComputerController.changeComputerStatus
);
router.patch(
  '/:id/room',
  authorize('ADMIN'),
  validateComputerIdParameter,
  validateComputerMovePayload,
  ComputerController.moveComputer
);

export default router;