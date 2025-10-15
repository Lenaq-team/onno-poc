import { RequestHandler, Router } from "express";
import { asyncWrapper } from "@/middlewares/async-wrapper";

export const batteryRouter = ({
  getBatteriesController,
}: {
  getBatteriesController: RequestHandler;
}) => {
  const router = Router();

  router.get('/', asyncWrapper(getBatteriesController));
  
  return router;
};
