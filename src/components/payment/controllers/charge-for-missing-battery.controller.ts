import { Request, Response } from 'express';
import { IPaymentService } from '@/shared/interfaces/services/IPaymentService';

export const chargeForMissingBatteryController = ({
  paymentService,
}: {
  paymentService: IPaymentService;
}) => {
  return async (req: Request, res: Response) => {
    const { 
      cardId,
      customerId,
      transactionAmount,
      description,
      userId,
      email,
      daysOverdue,
      token,
      batteryUuid,
     } = req.body;

    if (!token || !transactionAmount || !email || !description) {
      return res.status(400).json({
        error: 'token, amount and email are required'
      });
    }

    const payment = await paymentService.registerPaymentForMissingBattery({
      token,
      transactionAmount,
      description,
      email,
      userId,
      daysOverdue,
      cardId,
      customerId,
    }, batteryUuid);
    
    return res.status(200).json({
      success: true,
      data: payment,
      message: 'Payment processed successfully'
    });
  };
};