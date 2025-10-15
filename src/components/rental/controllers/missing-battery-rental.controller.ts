import { Request, Response } from 'express';
import { IRentService } from '@/shared/interfaces/services/IRentService';

export const missingBatteryRentalController = ({
  rentalService,
}: {
  rentalService: IRentService;
}) => {
  return async (req: Request, res: Response) => {
    const { rentalId } = req.params;

    if (!rentalId) {
      return res.status(400).json({
        error: 'rentalId is required'
      });
    }
    
    const rent = await rentalService.chargeForMissingBattery(rentalId);
    
    return res.status(200).json({
      success: true,
      data: rent,
      message: 'Rental charged for missing battery successfully'
    });
  };
};