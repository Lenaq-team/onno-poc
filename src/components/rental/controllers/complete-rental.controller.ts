import { Request, Response } from 'express';
import { IRentService } from '@/shared/interfaces/services/IRentService';

export const completeRentalController = ({
  rentalService,
}: {
  rentalService: IRentService;
}) => {
  return async (req: Request, res: Response) => {
    const { rentalId, batteryId } = req.body;

    if (!rentalId || !batteryId) {
      return res.status(400).json({
        error: 'rentalId and batteryId are required'
      });
    }
    
    const rent = await rentalService.completeRent({ rentalId, batteryId });
    
    return res.status(200).json({
      success: true,
      data: rent,
      message: 'Rental completed successfully'
    });
  };
};