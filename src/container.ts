import { LoanService } from './services/loan.service';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { prisma } from './db/prisma';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { UserService } from './services/user.service';

const loanRepository = new PrismaLoanRepository(prisma);
export const loanService = new LoanService(loanRepository);
export const userService = new UserService(new PrismaUserRepository(prisma));

