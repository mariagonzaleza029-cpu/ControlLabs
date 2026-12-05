import {EnvironmentStatus,ICreateEnvironmentDTO,IUpdateEnvironmentDTO
} from '../dtos/environment.dto';

export interface Environment extends ICreateEnvironmentDTO {
  id: string;
  estado: EnvironmentStatus;
}

export interface EnvironmentFilters {
  bloque?: string;
  estado?: EnvironmentStatus;
  q?: string;
}

export interface EnvironmentRepository {
  create(input: ICreateEnvironmentDTO): Promise<Environment>;
  findAll(filters?: EnvironmentFilters): Promise<Environment[]>;
  findById(id: string): Promise<Environment | null>;
  update(id: string, changes: IUpdateEnvironmentDTO): Promise<Environment | null>;
  updateStatus(id: string, estado: EnvironmentStatus): Promise<Environment | null>;
  countComputers(id: string): Promise<number>;
}