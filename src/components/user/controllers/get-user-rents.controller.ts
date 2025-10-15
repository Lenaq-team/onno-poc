import { Request, Response } from "express";
import { IUserService } from "@/shared/interfaces/services/IUserService";

export const getUserRentsController = ({
  userService,
}: {
  userService: IUserService;
}) => {
  return async (req: Request, res: Response) => {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required"
      });
    }

    const rents = await userService.getRentsByUserId(userId);

    if (!rents) {
      return res.status(404).json({
        success: false,
        message: "Rents not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: rents,
      message: "Rents found"
    });
  };
};
