import { ICreateUserDTO } from '../dtos/user.dto';

export type UserStatus = 'PENDIENTE_APROBACION' | 'APROBADO_Y_FIRMADO';

export interface User extends ICreateUserDTO {
  id: number;
  estado:UserStatus;
  createdAt: string;
  acceptedAt: string | null;
}

export interface UserFilters {
  roomId?: string;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: number): Promise<User | null>;
  updateStatus(
    id: number,
    expectedStatus: UserStatus,
    status: UserStatus
  ): Promise<User | null>;
}