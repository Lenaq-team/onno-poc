import { Request, Response } from 'express';
import { IRentService } from '@/shared/interfaces/services/IRentService';

export const startRentalController = ({
  rentalService,
}: {
  rentalService: IRentService;
}) => {
  return async (req: Request, res: Response) => {
    const { userId, batteryUuid } = req.body;
    
    if (!userId || !batteryUuid) {
      return res.status(400).json({
        error: 'userId and batteryUuid are required'
      });
    }
        
    const rent = await rentalService.startNewRent({ userId, batteryUuid });
    
    return res.status(200).json({
      success: true,
      data: rent,
      message: 'Rental started successfully'
    });
  };
};