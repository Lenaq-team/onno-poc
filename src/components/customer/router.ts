import { RequestHandler, Router } from 'express';
import { asyncWrapper } from '@/middlewares/async-wrapper';

export const customerRouter = ({
  updateUserCustomerIdController,
  addUserCustomerCardController,
}: {
  updateUserCustomerIdController: RequestHandler;
  addUserCustomerCardController: RequestHandler;
}): Router => {
  const router = Router();

  // Update MercadoPago Customer Id By UserId
  router.patch('/:userId', asyncWrapper(updateUserCustomerIdController));

  // Add Customer Card
  router.post('/:customerId/cards', asyncWrapper(addUserCustomerCardController));

  return router;
};
