import { Request, Response } from "express";
import { IBatteryService } from "@/shared/interfaces/services/IBatteryService";

export const getBatteriesController = ({
  batteryService,
}: {
  batteryService: IBatteryService;
}) => {
  return async (req: Request, res: Response) => {
    const batteries = await batteryService.getBatteries();

    return res.status(200).json({
      success: true,
      data: batteries,
      message: "Batteries found successfully"
    });
  };
};
