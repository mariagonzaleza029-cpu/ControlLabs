import {EquipmentStatus,EquipmentType,ICreateComputerDTO,IUpdateComputerDTO} from '../dtos/computer.dto';

export interface Computer extends ICreateComputerDTO {
  id: string;
  estado: EquipmentStatus;
}

export interface ComputerFilters {
  roomId?: string;
  estado?: EquipmentStatus;
  tipo?: EquipmentType;
}
export interface RoomSummary {
  id: string;
  estado: string;
  capacidadPcs: number;
}

export interface ComputerRepository {
  create(input: ICreateComputerDTO): Promise<Computer>;
  findAll(filters?: ComputerFilters): Promise<Computer[]>;
  findById(id: string): Promise<Computer | null>;
  update(id: string, changes: IUpdateComputerDTO): Promise<Computer | null>;
  updateStatus(id: string, estado: EquipmentStatus): Promise<Computer | null>;
  moveToRoom(id: string, roomId: string): Promise<Computer | null>;
  findRoom(roomId: string): Promise<RoomSummary | null>;
  countComputersInRoom(roomId: string): Promise<number>;
}