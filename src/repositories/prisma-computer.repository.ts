import { Equipment as PrismaEquipment, Prisma, PrismaClient } from '@prisma/client';
import {EQUIPMENT_STATUSES,EQUIPMENT_TYPES,EquipmentStatus,EquipmentType,ICreateComputerDTO,IUpdateComputerDTO} from '../dtos/computer.dto';
import { DomainError } from '../errors/domain.error';
import {Computer,ComputerFilters,ComputerRepository,RoomSummary} from './computer.repository';

const toEquipmentStatus = (value: string): EquipmentStatus => {
  const status = EQUIPMENT_STATUSES.find((candidate) => candidate === value);
  if (!status) {
    throw new Error(`Estado de equipo no reconocido en la base de datos: ${value}`);
  }
  return status;
};

const toEquipmentType = (value: string): EquipmentType => {
  const type = EQUIPMENT_TYPES.find((candidate) => candidate === value);
  if (!type) {
    throw new Error(`Tipo de equipo no reconocido en la base de datos: ${value}`);
  }
  return type;
};

const isPrismaError = (
  error: unknown,
  code: string
): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

const duplicatedField = (error: Prisma.PrismaClientKnownRequestError): DomainError =>
  new DomainError(
    'CONFLICT',
    String(error.meta?.target).includes('codigo_activo')
      ? 'Ya existe un equipo con ese código de activo.'
      : 'Ya existe un equipo con esa placa SENA.'
  );

export class PrismaComputerRepository implements ComputerRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateComputerDTO): Promise<Computer> {
    try {
      const equipment = await this.database.equipment.create({
        data: {
          placaSena: input.placaSena,
          codigoActivo: input.codigoActivo,
          tipo: input.tipo,
          roomId: input.roomId
        }
      });
      return this.toDomain(equipment);
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedField(error);
      }
      if (isPrismaError(error, 'P2003')) {
        throw new DomainError('VALIDATION_ERROR', 'El ambiente indicado no existe.');
      }
      throw error;
    }
  }

  public async findAll(filters: ComputerFilters = {}): Promise<Computer[]> {
    const equipment = await this.database.equipment.findMany({
      where: {
        ...(filters.roomId ? { roomId: filters.roomId } : {}),
        ...(filters.estado ? { estado: filters.estado } : {}),
        ...(filters.tipo ? { tipo: filters.tipo } : {})
      },
      orderBy: { placaSena: 'asc' }
    });
    return equipment.map((item) => this.toDomain(item));
  }

  public async findById(id: string): Promise<Computer | null> {
    const equipment = await this.database.equipment.findUnique({ where: { id } });
    return equipment ? this.toDomain(equipment) : null;
  }

  public async update(id: string, changes: IUpdateComputerDTO): Promise<Computer | null> {
    return this.updateOrNull(id, changes);
  }

  public async updateStatus(id: string, estado: EquipmentStatus): Promise<Computer | null> {
    return this.updateOrNull(id, { estado });
  }

  public async moveToRoom(id: string, roomId: string): Promise<Computer | null> {
    return this.updateOrNull(id, { roomId });
  }

  public findRoom(roomId: string): Promise<RoomSummary | null> {
    return this.database.room.findUnique({
      where: { id: roomId },
      select: { id: true, estado: true, capacidadPcs: true }
    });
  }

  public countComputersInRoom(roomId: string): Promise<number> {
    return this.database.equipment.count({ where: { roomId, tipo: 'COMPUTADOR' } });
  }

  private async updateOrNull(
    id: string,
    data: Prisma.EquipmentUncheckedUpdateInput
  ): Promise<Computer | null> {
    try {
      const equipment = await this.database.equipment.update({ where: { id }, data });
      return this.toDomain(equipment);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) {
        return null;
      }
      if (isPrismaError(error, 'P2002')) {
        throw duplicatedField(error);
      }
      throw error;
    }
  }

  private toDomain(equipment: PrismaEquipment): Computer {
    return {
      id: equipment.id,
      placaSena: equipment.placaSena,
      codigoActivo: equipment.codigoActivo,
      tipo: toEquipmentType(equipment.tipo),
      roomId: equipment.roomId,
      estado: toEquipmentStatus(equipment.estado)
    };
  }
}