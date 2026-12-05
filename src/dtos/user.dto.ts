import { UserRole } from '../auth/roles';

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
  password: string;
}

export interface IUpdateUserDTO {
  email?: string;
  nombre?: string;
  rol?: UserRole;
}

export interface IChangeUserStatusDTO {
  activo: boolean;
}

export interface IChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}