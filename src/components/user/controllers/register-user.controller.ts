import { Request, Response } from "express";
import { IUserService } from "@/shared/interfaces/services/IUserService";

export const registerUserController = ({
  userService,
}: {
  userService: IUserService;
}) => {
  return async (req: Request, res: Response) => {
    const { email, name, phone } = req.body;

    if (!email || !name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Email, name and phone are required"
      });
    }

    const user = await userService.registerUser({ email, name, phone });
    
    return res.status(201).json({
      success: true,
      data: user,
      message: "User registered successfully"
    });
  };
};