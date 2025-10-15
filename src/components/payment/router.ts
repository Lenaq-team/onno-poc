import { RequestHandler, Router } from 'express';
import { asyncWrapper } from '@/middlewares/async-wrapper';

export const paymentRouter = ({
  chargeWithStoredCardController,
  chargeWithTokenController,
  chargeForMissingBatteryController,
}: {
  chargeWithStoredCardController: RequestHandler;
  chargeWithTokenController: RequestHandler;
  chargeForMissingBatteryController: RequestHandler;
}): Router => {
  const router = Router();

  // Create Payment with Stored Card(for automatic charges)
  router.post('/payments/charge-with-stored-card', asyncWrapper(chargeWithStoredCardController));

  // Create Payment with Token(for first payment/frontend)
  router.post('/payments/charge-with-token', asyncWrapper(chargeWithTokenController));

  // Simulate scenario of missing battery
  router.post('/payments/charge-for-missing-battery', asyncWrapper(chargeForMissingBatteryController));

  return router;
};