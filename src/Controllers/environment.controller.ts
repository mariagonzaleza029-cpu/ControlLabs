import { NextFunction, Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { environmentService } from '../container';
import {EnvironmentStatus,IChangeEnvironmentStatusDTO,ICreateEnvironmentDTO,IUpdateEnvironmentDTO
} from '../dtos/environment.dto';

export class EnvironmentController {
  public static createEnvironment = async (
    req: Request<Record<string, string>, unknown, ICreateEnvironmentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const environment = await environmentService.createEnvironment(req.body);
      res.status(201).json({ success: true, data: environment });
    } catch (error) {
      next(error);
    }
  };

  public static getEnvironmentsByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { bloque?: string; estado?: string; q?: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { bloque, estado, q } = req.query;
      const environments = await environmentService.getEnvironments({
        ...(bloque ? { bloque: bloque.trim() } : {}),
        // El validador ya comprobó que estado es uno de los tres permitidos.
        ...(estado ? { estado: estado as EnvironmentStatus } : {}),
        ...(q ? { q: q.trim() } : {})
      });
      res.status(200).json({ success: true, data: environments });
    } catch (error) {
      next(error);
    }
  };

  public static getEnvironmentById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const environment = await environmentService.getEnvironment(req.params.id);
      res.status(200).json({ success: true, data: environment });
    } catch (error) {
      next(error);
    }
  };

  public static updateEnvironment = async (
    req: Request<{ id: string }, unknown, IUpdateEnvironmentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const environment = await environmentService.updateEnvironment(req.params.id, req.body);
      res.status(200).json({ success: true, data: environment });
    } catch (error) {
      next(error);
    }
  };

  public static changeEnvironmentStatus = async (
    req: Request<{ id: string }, unknown, IChangeEnvironmentStatusDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const environment = await environmentService.changeStatus(
        requireUser(req),
        req.params.id,
        req.body.estado
      );
      res.status(200).json({ success: true, data: environment });
    } catch (error) {
      next(error);
    }
  };
}