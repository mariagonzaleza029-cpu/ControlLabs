import { LoanService } from './services/loan.service';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { prisma } from './db/prisma';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { UserService } from './services/user.service';
import { PrismaEnvironmentRepository } from './repositories/prisma-environment.repository';
import { EnvironmentService } from './services/environment.service';
import { PrismaComputerRepository } from './repositories/prisma-computer.repository';
import { ComputerService } from './services/computer.service';

const loanRepository = new PrismaLoanRepository(prisma);
export const loanService = new LoanService(loanRepository);
export const userService = new UserService(new PrismaUserRepository(prisma));
export const environmentService = new EnvironmentService(new PrismaEnvironmentRepository(prisma));
export const computerService = new ComputerService(new PrismaComputerRepository(prisma));