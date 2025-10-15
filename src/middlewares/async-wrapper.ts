import { Request, Response, NextFunction, RequestHandler } from "express";

export const asyncWrapper = (fn: RequestHandler): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      res.status(500).json({ 
        error: "Internal server error",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };
};