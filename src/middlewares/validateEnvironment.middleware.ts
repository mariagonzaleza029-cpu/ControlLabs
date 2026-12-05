import { NextFunction, Request, Response } from 'express';
import { ENVIRONMENT_STATUSES } from '../dtos/environment.dto';
import {hasOnlyKeys,isOneOf,isPlainObject,isText,rejectValidation,validateIdParameter} from './validation.utils';

const isCapacity = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 1000;

export const validateEnvironmentIdParameter = validateIdParameter('ambiente');

export const validateEnvironmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['nombre', 'bloque', 'capacidadPcs']) ||
    !isText(body.nombre, 100) ||
    !isText(body.bloque, 50) ||
    !isCapacity(body.capacidadPcs)
  ) {
    rejectValidation(
      res,
      'Debes enviar nombre (máx. 100), bloque (máx. 50) y capacidadPcs (entero de 0 a 1000).'
    );
    return;
  }
  next();
};

export const validateEnvironmentUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['nombre', 'bloque', 'capacidadPcs']) ||
    Object.keys(body).length === 0 ||
    (body.nombre !== undefined && !isText(body.nombre, 100)) ||
    (body.bloque !== undefined && !isText(body.bloque, 50)) ||
    (body.capacidadPcs !== undefined && !isCapacity(body.capacidadPcs))
  ) {
    rejectValidation(
      res,
      'Envía al menos uno de: nombre (máx. 100), bloque (máx. 50) o capacidadPcs (entero de 0 a 1000).'
    );
    return;
  }
  next();
};

export const validateEnvironmentStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['estado']) ||
    !isOneOf(body.estado, ENVIRONMENT_STATUSES)
  ) {
    rejectValidation(res, 'Debes enviar únicamente estado: OPERATIVO, MANTENIMIENTO o INACTIVO.');
    return;
  }
  next();
};

export const validateEnvironmentSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { bloque, estado, q } = req.query;
  if (
    (bloque !== undefined && !isText(bloque, 50)) ||
    (estado !== undefined && !isOneOf(estado, ENVIRONMENT_STATUSES)) ||
    (q !== undefined && !isText(q, 100))
  ) {
    rejectValidation(res, 'Filtros válidos: bloque (texto), estado (OPERATIVO, MANTENIMIENTO, INACTIVO) y q (texto).');
    return;
  }
  next();
};