import { Prisma, PrismaClient } from '@prisma/client';
import { isUserRole } from '../auth/roles';
import { DomainError } from '../errors/domain.error';
import {AuthUser, NewUserData,PublicUser,UserChanges,UserFilters,UserRepository
} from './user.repository';

const publicSelect = {
  id: true,
  email: true,
  nombre: true,
  rol: true,
  activo: true,
  createdAt: true
} as const;

type PublicRow = Prisma.UserGetPayload<{ select: typeof publicSelect }>;

const isPrismaError = (
  error: unknown,
  code: string
): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

const duplicatedEmail = (): DomainError =>
  new DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async findByEmail(email: string): Promise<AuthUser | null> {
    const user = await this.database.user.findUnique({ where: { email } });
    return user ? this.toAuthUser(user) : null;
  }

  public async findAuthById(id: string): Promise<AuthUser | null> {
    const user = await this.database.user.findUnique({ where: { id } });
    return user ? this.toAuthUser(user) : null;
  }

  public async create(data: NewUserData): Promise<PublicUser> {
    try {
      const user = await this.database.user.create({
        data: {
          email: data.email,
          nombre: data.nombre,
          rol: data.rol,
          passwordHash: data.passwordHash
        },
        select: publicSelect
      });
      return this.toPublic(user);
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedEmail();
      }
      throw error;
    }
  }

  public async findAll(filters: UserFilters = {}): Promise<PublicUser[]> {
    const users = await this.database.user.findMany({
      where: {
        ...(filters.rol ? { rol: filters.rol } : {}),
        ...(filters.activo !== undefined ? { activo: filters.activo } : {}),
        ...(filters.q
          ? {
              OR: [
                { nombre: { contains: filters.q, mode: 'insensitive' as const } },
                { email: { contains: filters.q, mode: 'insensitive' as const } }
              ]
            }
          : {})
      },
      select: publicSelect,
      orderBy: { nombre: 'asc' }
    });
    return users.map((user) => this.toPublic(user));
  }

  public async findById(id: string): Promise<PublicUser | null> {
    const user = await this.database.user.findUnique({
      where: { id },
      select: publicSelect
    });
    return user ? this.toPublic(user) : null;
  }

  public async update(id: string, changes: UserChanges): Promise<PublicUser | null> {
    try {
      const user = await this.database.user.update({
        where: { id },
        data: changes,
        select: publicSelect
      });
      return this.toPublic(user);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) {
        return null;
      }
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedEmail();
      }
      throw error;
    }
  }

  public async setActive(id: string, activo: boolean): Promise<PublicUser | null> {
    try {
      const user = await this.database.user.update({
        where: { id },
        data: { activo },
        select: publicSelect
      });
      return this.toPublic(user);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) {
        return null;
      }
      throw error;
    }
  }

  public async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.database.user.update({ where: { id }, data: { passwordHash } });
  }

  private toAuthUser(user: {
    id: string;
    email: string;
    nombre: string;
    rol: string;
    activo: boolean;
    passwordHash: string | null;
  }): AuthUser {
    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      passwordHash: user.passwordHash
    };
  }

  private toPublic(user: PublicRow): PublicUser {
    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      createdAt: user.createdAt.toISOString()
    };
  }
}