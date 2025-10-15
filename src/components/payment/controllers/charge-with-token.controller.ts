import { Request, Response } from 'express';
import { IPaymentService } from '@/shared/interfaces/services/IPaymentService';

export const chargeWithTokenController = ({
  paymentService,
}: {
  paymentService: IPaymentService;
}) => {
  return async (req: Request, res: Response) => {
    const { 
      token,
      transactionAmount,
      description,
      email,
      userId,
      customerId,
      cardId, 
      daysOverdue,
    } = req.body;

    if (!token || !transactionAmount || !email || !description) {
      return res.status(400).json({
        error: 'token, transactionAmount and email are required'
      });
    }

    const payment = await paymentService.registerPaymentWithToken({
      token,
      transactionAmount,
      description,
      email,
      userId,
      customerId,
      cardId,
      daysOverdue,
    });

    return res.status(200).json({
      success: true,
      data: payment,
      message: 'Payment processed successfully'
    });
  };
};