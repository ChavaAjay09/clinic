import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const message = result.error.errors.map((e) => e.message).join(', ');
      next(new AppError(message, 400));
      return;
    }

    if (result.data.body) req.body = result.data.body;
    if (result.data.query) req.query = result.data.query as typeof req.query;
    if (result.data.params) req.params = result.data.params;

    next();
  };
};
