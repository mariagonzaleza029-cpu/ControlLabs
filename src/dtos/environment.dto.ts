export const ENVIRONMENT_STATUSES = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'] as const;
export type EnvironmentStatus = (typeof ENVIRONMENT_STATUSES)[number];

export interface ICreateEnvironmentDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
}

export interface IUpdateEnvironmentDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
}

export interface IChangeEnvironmentStatusDTO {
  estado: EnvironmentStatus;
}