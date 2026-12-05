import { Router } from 'express';
import loanRoutes from './loan.routes';
import userRouters from './user.routes';
import environmentRouters from './environment.routes'; 
import computerRoutes from './computer.routes'
import authRoutes from './auth.routes';


const router = Router();
router.use('/loans', loanRoutes);
router.use('/users', userRouters);
router.use('/enviroments', environmentRouters)
router.use('/computers', computerRoutes)
router.use('/auth', authRoutes);



export default router;