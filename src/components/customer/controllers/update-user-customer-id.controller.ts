import { Request, Response } from 'express';
import { IUserService } from '@/shared/interfaces/services/IUserService';

export const updateUserCustomerIdController = ({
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

    const user = await userService.updateUserCustomerId(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
      message: "User customerId updated successfully"
    });
  };
};