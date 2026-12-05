import { Room as PrismaRoom, Prisma, PrismaClient } from '@prisma/client';
import {ENVIRONMENT_STATUSES,EnvironmentStatus,ICreateEnvironmentDTO,IUpdateEnvironmentDTO} from '../dtos/environment.dto';
import { DomainError } from '../errors/domain.error';
import {Environment,EnvironmentFilters,EnvironmentRepository
} from './environment.repository';

const toEnvironmentStatus = (value: string): EnvironmentStatus => {
  const status = ENVIRONMENT_STATUSES.find((candidate) => candidate === value);
  if (!status) {
    throw new Error(`Estado de ambiente no reconocido en la base de datos: ${value}`);
  }
  return status;
};

const isPrismaError = (
  error: unknown,
  code: string
): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

const duplicatedName = (): DomainError =>
  new DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');

export class PrismaEnvironmentRepository implements EnvironmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateEnvironmentDTO): Promise<Environment> {
    try {
      const room = await this.database.room.create({
        data: {
          nombre: input.nombre,
          bloque: input.bloque,
          capacidadPcs: input.capacidadPcs
        }
      });
      return this.toDomain(room);
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedName();
      }
      throw error;
    }
  }

  public async findAll(filters: EnvironmentFilters = {}): Promise<Environment[]> {
    const rooms = await this.database.room.findMany({
      where: {
        ...(filters.bloque ? { bloque: filters.bloque } : {}),
        ...(filters.estado ? { estado: filters.estado } : {}),
        ...(filters.q
          ? { nombre: { contains: filters.q, mode: 'insensitive' as const } }
          : {})
      },
      orderBy: { nombre: 'asc' }
    });
    return rooms.map((room) => this.toDomain(room));
  }

  public async findById(id: string): Promise<Environment | null> {
    const room = await this.database.room.findUnique({ where: { id } });
    return room ? this.toDomain(room) : null;
  }

  public async update(
    id: string,
    changes: IUpdateEnvironmentDTO
  ): Promise<Environment | null> {
    try {
      const room = await this.database.room.update({ where: { id }, data: changes });
      return this.toDomain(room);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) {
        return null;
      }
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedName();
      }
      throw error;
    }
  }

  public async updateStatus(
    id: string,
    estado: EnvironmentStatus
  ): Promise<Environment | null> {
    try {
      const room = await this.database.room.update({ where: { id }, data: { estado } });
      return this.toDomain(room);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) {
        return null;
      }
      throw error;
    }
  }

  public countComputers(id: string): Promise<number> {
    return this.database.equipment.count({ where: { roomId: id, tipo: 'COMPUTADOR' } });
  }

  private toDomain(room: PrismaRoom): Environment {
    return {
      id: room.id,
      nombre: room.nombre,
      bloque: room.bloque,
      capacidadPcs: room.capacidadPcs,
      estado: toEnvironmentStatus(room.estado)
    };
  }
}