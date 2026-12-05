import { UserRole } from '../auth/roles';

// Usuario completo: solo lo usa el login y el cambio de contraseña (incluye el hash).
export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  passwordHash: string | null;
}

// Usuario que se devuelve por la API: NUNCA incluye passwordHash.
export interface PublicUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

export interface UserFilters {
  rol?: UserRole;
  activo?: boolean;
  q?: string;
}

export interface NewUserData {
  email: string;
  nombre: string;
  rol: UserRole;
  passwordHash: string;
}

export interface UserChanges {
  email?: string;
  nombre?: string;
  rol?: UserRole;
}

export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findAuthById(id: string): Promise<AuthUser | null>;
  create(data: NewUserData): Promise<PublicUser>;
  findAll(filters?: UserFilters): Promise<PublicUser[]>;
  findById(id: string): Promise<PublicUser | null>;
  update(id: string, changes: UserChanges): Promise<PublicUser | null>;
  setActive(id: string, activo: boolean): Promise<PublicUser | null>;
  updatePasswordHash(id: string, passwordHash: string): Promise<void>;
}