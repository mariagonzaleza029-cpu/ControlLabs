import { NextFunction, Request, Response } from 'express';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_REGEX.test(value);

export const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const hasOnlyKeys = (
  value: Record<string, unknown>,
  allowed: readonly string[]
): boolean => Object.keys(value).every((key) => allowed.includes(key));

export const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

export const isOneOf = <T extends string>(
  value: unknown,
  options: readonly T[]
): value is T => typeof value === 'string' && options.some((option) => option === value);

export const rejectValidation = (res: Response, message: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: message });
};

export const validateIdParameter =
  (label: string) =>
  (req: Request<{ id: string }>, res: Response, next: NextFunction): void => {
    if (!isUuid(req.params.id)) {
      rejectValidation(res, `El identificador de ${label} debe ser un UUID válido.`);
      return;
    }
    next();
  };