import { AuthenticatedUser } from '../auth/authenticated-user';
import {EquipmentStatus,EquipmentType,ICreateComputerDTO,IUpdateComputerDTO} from '../dtos/computer.dto';
import { DomainError } from '../errors/domain.error';
import {Computer,ComputerFilters,ComputerRepository,RoomSummary
} from '../repositories/computer.repository';

// El guarda reporta daños; solo el administrador devuelve un equipo a OPERATIVO.
const GUARD_ALLOWED_STATUSES: readonly EquipmentStatus[] = ['MANTENIMIENTO', 'FUERA_DE_SERVICIO'];

export class ComputerService {
  constructor(private readonly computerRepository: ComputerRepository) {}

  public async createComputer(input: ICreateComputerDTO): Promise<Computer> {
    await this.assertRoomCanReceive(input.roomId, input.tipo);
    return this.computerRepository.create({
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      tipo: input.tipo,
      roomId: input.roomId
    });
  }

  public getComputers(filters: ComputerFilters = {}): Promise<Computer[]> {
    return this.computerRepository.findAll(filters);
  }

  public async getComputer(id: string): Promise<Computer> {
    const computer = await this.computerRepository.findById(id);
    if (!computer) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return computer;
  }

  public async updateComputer(id: string, changes: IUpdateComputerDTO): Promise<Computer> {
    const current = await this.getComputer(id);

    // Cambiar el tipo a COMPUTADOR ocupa un cupo del ambiente: se valida igual que al crear.
    if (changes.tipo === 'COMPUTADOR' && current.tipo !== 'COMPUTADOR') {
      await this.assertRoomCanReceive(current.roomId, 'COMPUTADOR');
    }

    const updated = await this.computerRepository.update(id, {
      ...(changes.placaSena !== undefined ? { placaSena: changes.placaSena.trim() } : {}),
      ...(changes.codigoActivo !== undefined
        ? { codigoActivo: changes.codigoActivo.trim() }
        : {}),
      ...(changes.tipo !== undefined ? { tipo: changes.tipo } : {})
    });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return updated;
  }

  public async changeStatus(
    actor: AuthenticatedUser,
    id: string,
    estado: EquipmentStatus
  ): Promise<Computer> {
    await this.getComputer(id);

    if (actor.rol !== 'ADMIN' && !GUARD_ALLOWED_STATUSES.includes(estado)) {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un administrador puede devolver un equipo a OPERATIVO.'
      );
    }

    const updated = await this.computerRepository.updateStatus(id, estado);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return updated;
  }

  public async moveComputer(id: string, roomId: string): Promise<Computer> {
    const current = await this.getComputer(id);

    if (current.roomId === roomId) {
      throw new DomainError('CONFLICT', 'El equipo ya está en ese ambiente.');
    }
    if (current.estado === 'FUERA_DE_SERVICIO') {
      throw new DomainError(
        'CONFLICT',
        'Un equipo fuera de servicio no puede trasladarse; cambia primero su estado.'
      );
    }
    await this.assertRoomCanReceive(roomId, current.tipo);

    const moved = await this.computerRepository.moveToRoom(id, roomId);
    if (!moved) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return moved;
  }

  // El ambiente debe existir, estar OPERATIVO y, si el equipo es un COMPUTADOR, tener cupo.
  private async assertRoomCanReceive(roomId: string, tipo: EquipmentType): Promise<RoomSummary> {
    const room = await this.computerRepository.findRoom(roomId);
    if (!room) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
    }
    if (room.estado !== 'OPERATIVO') {
      throw new DomainError('CONFLICT', 'El ambiente de destino no está operativo.');
    }
    if (tipo === 'COMPUTADOR') {
      const installed = await this.computerRepository.countComputersInRoom(roomId);
      if (installed >= room.capacidadPcs) {
        throw new DomainError(
          'CONFLICT',
          `El ambiente ya tiene ${installed} de ${room.capacidadPcs} computadores permitidos.`
        );
      }
    }
    return room;
  }
}