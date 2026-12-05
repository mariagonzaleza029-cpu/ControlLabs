import { NextFunction, Request, Response } from 'express';
import { USER_ROLES } from '../auth/roles';
import {
  hasOnlyKeys,
  isOneOf,
  isPlainObject,
  isText,
  rejectValidation,
  validateIdParameter
} from './validation.utils';

const isEmail = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length <= 255 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// bcrypt solo usa los primeros 72 bytes; exigimos entre 8 y 72.
const isPassword = (value: unknown): value is string =>
  typeof value === 'string' &&
  Buffer.byteLength(value, 'utf8') >= 8 &&
  Buffer.byteLength(value, 'utf8') <= 72;

export const validateUserIdParameter = validateIdParameter('usuario');

export const validateUserPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['email', 'nombre', 'rol', 'password']) ||
    !isEmail(body.email) ||
    !isText(body.nombre, 150) ||
    !isOneOf(body.rol, USER_ROLES) ||
    !isPassword(body.password)
  ) {
    rejectValidation(
      res,
      'Debes enviar email válido, nombre (máx. 150), rol (ADMIN, GUARDA o INSTRUCTOR) y password de 8 a 72 bytes.'
    );
    return;
  }
  next();
};

export const validateUserUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['email', 'nombre', 'rol']) ||
    Object.keys(body).length === 0 ||
    (body.email !== undefined && !isEmail(body.email)) ||
    (body.nombre !== undefined && !isText(body.nombre, 150)) ||
    (body.rol !== undefined && !isOneOf(body.rol, USER_ROLES))
  ) {
    rejectValidation(res, 'Envía al menos uno de: email válido, nombre (máx. 150) o rol válido.');
    return;
  }
  next();
};

export const validateUserStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (!isPlainObject(body) || !hasOnlyKeys(body, ['activo']) || typeof body.activo !== 'boolean') {
    rejectValidation(res, 'Debes enviar únicamente { "activo": true | false }.');
    return;
  }
  next();
};

export const validateChangePasswordPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['currentPassword', 'newPassword']) ||
    typeof body.currentPassword !== 'string' ||
    body.currentPassword.length === 0 ||
    !isPassword(body.newPassword)
  ) {
    rejectValidation(
      res,
      'Debes enviar currentPassword y newPassword (de 8 a 72 bytes).'
    );
    return;
  }
  next();
};

export const validateUserSearchQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { rol, activo, q } = req.query;
  if (
    (rol !== undefined && !isOneOf(rol, USER_ROLES)) ||
    (activo !== undefined && activo !== 'true' && activo !== 'false') ||
    (q !== undefined && !isText(q, 100))
  ) {
    rejectValidation(
      res,
      'Filtros válidos: rol (ADMIN, GUARDA, INSTRUCTOR), activo (true o false) y q (texto).'
    );
    return;
  }
  next();
};