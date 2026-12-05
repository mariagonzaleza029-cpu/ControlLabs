import bcrypt from 'bcryptjs';
import { AuthenticatedUser } from '../auth/authenticated-user';
import {IChangePasswordDTO,ICreateUserDTO,IUpdateUserDTO
} from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { PublicUser, UserFilters, UserRepository } from '../repositories/user.repository';

const BCRYPT_ROUNDS = 12;

export class UserService {
  static changeOwnPassword(arg0: AuthenticatedUser, body: IChangePasswordDTO) {
    throw new Error('Method not implemented.');
  }
  static changeStatus(arg0: AuthenticatedUser, id: string, activo: boolean) {
    throw new Error('Method not implemented.');
  }
  static updateUser(arg0: AuthenticatedUser, id: string, body: IUpdateUserDTO) {
    throw new Error('Method not implemented.');
  }
  static getUsers(arg0: AuthenticatedUser, arg1: { q?: string | undefined; activo?: boolean | undefined; rol?: "ADMIN" | "GUARDA" | "INSTRUCTOR" | undefined; }) {
    throw new Error('Method not implemented.');
  }
  static createUser(body: ICreateUserDTO) {
    throw new Error('Method not implemented.');
  }
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    return this.userRepository.create({
      email: input.email.trim().toLowerCase(),
      nombre: input.nombre.trim(),
      rol: input.rol,
      passwordHash
    });
  }

  public getUsers(actor: AuthenticatedUser, filters: UserFilters = {}): Promise<PublicUser[]> {
    // El guarda solo necesita ver instructores activos para elegir al destinatario de un préstamo.
    if (actor.rol === 'GUARDA') {
      return this.userRepository.findAll({ ...filters, rol: 'INSTRUCTOR', activo: true });
    }
    return this.userRepository.findAll(filters);
  }

  public async getUser(actor: AuthenticatedUser, id: string): Promise<PublicUser> {
    if (actor.rol !== 'ADMIN' && actor.id !== id) {
      throw new DomainError('FORBIDDEN', 'Solo puedes consultar tu propio perfil.');
    }
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async updateUser(
    actor: AuthenticatedUser,
    id: string,
    changes: IUpdateUserDTO
  ): Promise<PublicUser> {
    if (id === actor.id && changes.rol !== undefined && changes.rol !== actor.rol) {
      throw new DomainError('FORBIDDEN', 'No puedes cambiar tu propio rol.');
    }
    const user = await this.userRepository.update(id, {
      ...(changes.email !== undefined ? { email: changes.email.trim().toLowerCase() } : {}),
      ...(changes.nombre !== undefined ? { nombre: changes.nombre.trim() } : {}),
      ...(changes.rol !== undefined ? { rol: changes.rol } : {})
    });
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async changeStatus(
    actor: AuthenticatedUser,
    id: string,
    activo: boolean
  ): Promise<PublicUser> {
    if (id === actor.id && !activo) {
      throw new DomainError('FORBIDDEN', 'No puedes desactivar tu propia cuenta.');
    }
    const user = await this.userRepository.setActive(id, activo);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async changeOwnPassword(
    actor: AuthenticatedUser,
    input: IChangePasswordDTO
  ): Promise<void> {
    const user = await this.userRepository.findAuthById(actor.id);
    if (!user || !user.activo) {
      throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
    }
    const currentMatches =
      user.passwordHash !== null &&
      (await bcrypt.compare(input.currentPassword, user.passwordHash));
    if (!currentMatches) {
      throw new DomainError('VALIDATION_ERROR', 'La contraseña actual no es correcta.');
    }
    if (input.currentPassword === input.newPassword) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La nueva contraseña debe ser diferente a la actual.'
      );
    }
    await this.userRepository.updatePasswordHash(
      actor.id,
      await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS)
    );
  }
}