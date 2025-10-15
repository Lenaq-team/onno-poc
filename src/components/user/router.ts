import { RequestHandler, Router } from 'express';
import { asyncWrapper } from '@/middlewares/async-wrapper';

export const userRouter = ({
  getUserController,
  registerUserController,
  getUserRentsController,
}: {
  getUserController: RequestHandler;
  registerUserController: RequestHandler;
  getUserRentsController: RequestHandler;
}): Router => {
  const router = Router();

  // Get User Rents
  router.get('/:userId/rents', asyncWrapper(getUserRentsController));

  // Get User
  router.get('/:userId', asyncWrapper(getUserController));

  // Register User
  router.post('/register', asyncWrapper(registerUserController));

  return router;
};