import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { PurchaseBundleUseCase } from '../../../application/subscription/usecases/PurchaseBundleUseCase';
import { BundleTier } from '../../../domain/subscription/entities/SubscriptionBundle';
import { z } from 'zod';

const PurchaseBundleSchema = z.object({
  tier: z.enum(['BASIC', 'PRO', 'ENTERPRISE'])
});

export class SubscriptionController {
  constructor(private purchaseBundleUseCase: PurchaseBundleUseCase) {}

  async purchaseBundle(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = PurchaseBundleSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
      }

      const { tier } = validation.data;
      const userId = req.userId!;

      const response = await this.purchaseBundleUseCase.execute({
        userId,
        tier: tier as BundleTier
      });

      res.status(201).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }
}
