import { AuthenticatedUser } from '../auth/authenticated-user';
import {EnvironmentStatus,ICreateEnvironmentDTO,IUpdateEnvironmentDTO} from '../dtos/environment.dto';
import { DomainError } from '../errors/domain.error';
import {Environment,EnvironmentFilters,EnvironmentRepository} from '../repositories/environment.repository';

// El guarda solo puede alternar un ambiente entre estos dos estados.
const GUARD_ALLOWED_STATUSES: readonly EnvironmentStatus[] = ['OPERATIVO', 'MANTENIMIENTO'];

export class EnvironmentService {
  constructor(private readonly environmentRepository: EnvironmentRepository) {}

  public createEnvironment(input: ICreateEnvironmentDTO): Promise<Environment> {
    return this.environmentRepository.create({
      nombre: input.nombre.trim(),
      bloque: input.bloque.trim(),
      capacidadPcs: input.capacidadPcs
    });
  }

  public getEnvironments(filters: EnvironmentFilters = {}): Promise<Environment[]> {
    return this.environmentRepository.findAll(filters);
  }

  public async getEnvironment(id: string): Promise<Environment> {
    const environment = await this.environmentRepository.findById(id);
    if (!environment) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return environment;
  }

  public async updateEnvironment(
    id: string,
    changes: IUpdateEnvironmentDTO
  ): Promise<Environment> {
    await this.getEnvironment(id);

    if (changes.capacidadPcs !== undefined) {
      const installed = await this.environmentRepository.countComputers(id);
      if (changes.capacidadPcs < installed) {
        throw new DomainError(
          'CONFLICT',
          `La capacidad no puede ser menor a los ${installed} computadores instalados.`
        );
      }
    }

    const updated = await this.environmentRepository.update(id, {
      ...(changes.nombre !== undefined ? { nombre: changes.nombre.trim() } : {}),
      ...(changes.bloque !== undefined ? { bloque: changes.bloque.trim() } : {}),
      ...(changes.capacidadPcs !== undefined ? { capacidadPcs: changes.capacidadPcs } : {})
    });
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return updated;
  }

  public async changeStatus(
    actor: AuthenticatedUser,
    id: string,
    estado: EnvironmentStatus
  ): Promise<Environment> {
    const current = await this.getEnvironment(id);

    if (
      actor.rol !== 'ADMIN' &&
      (!GUARD_ALLOWED_STATUSES.includes(estado) ||
        !GUARD_ALLOWED_STATUSES.includes(current.estado))
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un administrador puede inactivar o reactivar un ambiente inactivo.'
      );
    }

    const updated = await this.environmentRepository.updateStatus(id, estado);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return updated;
  }
}