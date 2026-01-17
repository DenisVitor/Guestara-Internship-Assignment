import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const validate = {
  priceQuery: (req: Request, res: Response, next: NextFunction) => {
    const schema = z.object({
      duration: z.coerce.number().min(0.5).max(24).optional(),
      requestTime: z.string().datetime().optional(),
      quantity: z.coerce.number().min(1).max(100).optional()
    });
    const result = schema.safeParse(req.query);
    if (!result.success) return res.status(400).json(result.error.format());
    Object.assign(req.query, result.data);
    next();
  },

  listQuery: (req: Request, res: Response, next: NextFunction) => {
    const schema = z.object({
      page: z.coerce.number().min(1).optional(),
      limit: z.coerce.number().min(1).max(100).optional(),
      search: z.string().optional(),
      sortBy: z.enum(['name', 'price', 'createdAt']).optional(),
      category: z.string().optional(),
      active: z.coerce.boolean().optional()
    });
    const result = schema.safeParse(req.query);
    if (!result.success) return res.status(400).json(result.error.format());
    next();
  }
};
