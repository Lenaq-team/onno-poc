import { RequestHandler, Router } from 'express';
import { asyncWrapper } from '@/middlewares/async-wrapper';

export const rentalRouter = ({
  startRentalController,
  completeRentalController,
  missingBatteryRentalController,
  getRentalController,
}: {
  startRentalController: RequestHandler;
  completeRentalController: RequestHandler;
  missingBatteryRentalController: RequestHandler;
  getRentalController: RequestHandler;
}): Router => {
  const router = Router();

  // Start Rental
  router.post('/start', asyncWrapper(startRentalController));

  // Complete Rental
  router.post('/complete', asyncWrapper(completeRentalController));

  // Missing Battery Rental
  router.post('/missing-battery/:rentalId', asyncWrapper(missingBatteryRentalController));

  // Get Rental
  router.get('/:rentalId', asyncWrapper(getRentalController));

  return router;
};