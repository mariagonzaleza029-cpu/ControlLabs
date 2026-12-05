import { NextFunction, Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { computerService } from '../container';
import {EquipmentStatus,EquipmentType,IChangeComputerStatusDTO,ICreateComputerDTO,IMoveComputerDTO,IUpdateComputerDTO} from '../dtos/computer.dto';

export class ComputerController {
  public static createComputer = async (
    req: Request<Record<string, string>, unknown, ICreateComputerDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const computer = await computerService.createComputer(req.body);
      res.status(201).json({ success: true, data: computer });
    } catch (error) {
      next(error);
    }
  };

  public static getComputersByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { roomId?: string; estado?: string; tipo?: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { roomId, estado, tipo } = req.query;
      const computers = await computerService.getComputers({
        ...(roomId ? { roomId } : {}),
        // El validador ya comprobó que estado y tipo son valores permitidos.
        ...(estado ? { estado: estado as EquipmentStatus } : {}),
        ...(tipo ? { tipo: tipo as EquipmentType } : {})
      });
      res.status(200).json({ success: true, data: computers });
    } catch (error) {
      next(error);
    }
  };

  public static getComputerById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const computer = await computerService.getComputer(req.params.id);
      res.status(200).json({ success: true, data: computer });
    } catch (error) {
      next(error);
    }
  };

  public static updateComputer = async (
    req: Request<{ id: string }, unknown, IUpdateComputerDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const computer = await computerService.updateComputer(req.params.id, req.body);
      res.status(200).json({ success: true, data: computer });
    } catch (error) {
      next(error);
    }
  };

  public static changeComputerStatus = async (
    req: Request<{ id: string }, unknown, IChangeComputerStatusDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const computer = await computerService.changeStatus(
        requireUser(req),
        req.params.id,
        req.body.estado
      );
      res.status(200).json({ success: true, data: computer });
    } catch (error) {
      next(error);
    }
  };

  public static moveComputer = async (
    req: Request<{ id: string }, unknown, IMoveComputerDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const computer = await computerService.moveComputer(req.params.id, req.body.roomId);
      res.status(200).json({ success: true, data: computer });
    } catch (error) {
      next(error);
    }
  };
}