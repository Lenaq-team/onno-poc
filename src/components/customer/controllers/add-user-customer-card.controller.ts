import { Request, Response } from 'express';
import { IUserService } from '@/shared/interfaces/services/IUserService';

export const addUserCustomerCardController = ({
  userService,
}: {
  userService: IUserService;
}) => {
  return async (req: Request, res: Response) => {
    const { customerId } = req.params;
    const { token, userId, cardholderName, cardholderEmail, identificationNumber, identificationType } = req.body;

    if (
      !customerId ||
      !token ||
      !userId ||
      !cardholderName ||
      !cardholderEmail ||
      !identificationNumber ||
      !identificationType
    ) {
      return res.status(400).json({
        success: false,
        message: "customerId, token, userId, cardholderName, cardholderEmail, identificationNumber and identificationType are required"
      });
    }

    const result = await userService.addCardToCustomer(customerId, { token, userId, cardholderName, cardholderEmail, identificationNumber, identificationType });

    if (!result) {
      return res.status(400).json({
        success: false,
        message: "💥 Failed to add card to customer"
      });
    }

    const { user, card } = result;

    return res.status(201).json({
      success: true,
      data: {
        user,
        card
      },
      message: "✅ Card added to customer successfully"
    });
  };
};