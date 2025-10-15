import { Request, Response } from 'express';
import { IPaymentService } from '@/shared/interfaces/services/IPaymentService';

export const chargeWithStoredCardController = ({
  paymentService,
}: {
  paymentService: IPaymentService;
}) => {
  return async (req: Request, res: Response) => {
    const {
      customerId,
      cardId,
      transactionAmount,
      description,
      userId,
      email,
      daysOverdue,
      token,
    } = req.body;

    if (!customerId || !cardId || !transactionAmount) {
      return res.status(400).json({
        error: 'customerId, cardId y amount son requeridos'
      });
    }

    const payment = await paymentService.registerPaymentWithStoredCard({
      customerId,
      cardId,
      transactionAmount,
      description,
      userId,
      email,
      daysOverdue,
      token,
    });

    return res.status(200).json({
      success: true,
      data: payment,
      message: 'Payment processed successfully'
    });
  };
};