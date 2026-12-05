import { NextFunction, Request, Response } from 'express';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../dtos/computer.dto';
import {hasOnlyKeys,isOneOf,isPlainObject,isText,isUuid,rejectValidation,validateIdParameter} from './validation.utils';

export const validateComputerIdParameter = validateIdParameter('equipo');

export const validateComputerPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['placaSena', 'codigoActivo', 'tipo', 'roomId']) ||
    !isText(body.placaSena, 50) ||
    !isText(body.codigoActivo, 100) ||
    !isOneOf(body.tipo, EQUIPMENT_TYPES) ||
    !isUuid(body.roomId)
  ) {
    rejectValidation(
      res,
      'Debes enviar placaSena (máx. 50), codigoActivo (máx. 100), tipo válido y roomId (UUID).'
    );
    return;
  }
  next();
};

export const validateComputerUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['placaSena', 'codigoActivo', 'tipo']) ||
    Object.keys(body).length === 0 ||
    (body.placaSena !== undefined && !isText(body.placaSena, 50)) ||
    (body.codigoActivo !== undefined && !isText(body.codigoActivo, 100)) ||
    (body.tipo !== undefined && !isOneOf(body.tipo, EQUIPMENT_TYPES))
  ) {
    rejectValidation(res, 'Envía al menos uno de: placaSena, codigoActivo o tipo válido.');
    return;
  }
  next();
};

export const validateComputerStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['estado']) ||
    !isOneOf(body.estado, EQUIPMENT_STATUSES)
  ) {
    rejectValidation(
      res,
      'Debes enviar únicamente estado: OPERATIVO, MANTENIMIENTO o FUERA_DE_SERVICIO.'
    );
    return;
  }
  next();
};

export const validateComputerMovePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (!isPlainObject(body) || !hasOnlyKeys(body, ['roomId']) || !isUuid(body.roomId)) {
    rejectValidation(res, 'Debes enviar únicamente roomId con un UUID válido.');
    return;
  }
  next();
};

export const validateComputerSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { roomId, estado, tipo } = req.query;
  if (
    (roomId !== undefined && !isUuid(roomId)) ||
    (estado !== undefined && !isOneOf(estado, EQUIPMENT_STATUSES)) ||
    (tipo !== undefined && !isOneOf(tipo, EQUIPMENT_TYPES))
  ) {
    rejectValidation(res, 'Filtros válidos: roomId (UUID), estado y tipo (valores permitidos).');
    return;
  }
  next();
};