import { NextFunction, Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { UserRole } from '../auth/roles';
import { userService } from '../container';
import {IChangePasswordDTO,IChangeUserStatusDTO,ICreateUserDTO,IUpdateUserDTO
} from '../dtos/user.dto';
import { UserService } from '../services/user.service';

export class UserController {
  public static createUser = async (
    req: Request<Record<string, string>, unknown, ICreateUserDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await UserService.createUser(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  public static getUsersByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { rol?: string; activo?: string; q?: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { rol, activo, q } = req.query;
      const users = await UserService.getUsers(requireUser(req), {
        // El validador ya comprobó que rol es uno de los tres permitidos.
        ...(rol ? { rol: rol as UserRole } : {}),
        ...(activo !== undefined ? { activo: activo === 'true' } : {}),
        ...(q ? { q: q.trim() } : {})
      });
      res.status(200).json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  };

    public static getUserById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.getUser(requireUser(req), req.params.id);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  public static updateUser = async (
    req: Request<{ id: string }, unknown, IUpdateUserDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await UserService.updateUser(requireUser(req), req.params.id, req.body);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  public static changeUserStatus = async (
    req: Request<{ id: string }, unknown, IChangeUserStatusDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await UserService.changeStatus(
        requireUser(req),
        req.params.id,
        req.body.activo
      );
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  public static changeOwnPassword = async (
    req: Request<Record<string, string>, unknown, IChangePasswordDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await UserService.changeOwnPassword(requireUser(req), req.body);
      res.status(200).json({ success: true, data: { message: 'Contraseña actualizada.' } });
    } catch (error) {
      next(error);
    }
  };
}