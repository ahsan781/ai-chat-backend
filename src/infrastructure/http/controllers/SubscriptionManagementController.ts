import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/advancedAuthMiddleware';
import { CreateSubscriptionUseCase } from '../../../application/subscription/usecases/CreateSubscriptionUseCase';
import { CancelSubscriptionUseCase } from '../../../application/subscription/usecases/CancelSubscriptionUseCase';
import { BillingCycle } from '../../../domain/subscription/entities/Subscription';
import { Role } from '../../../domain/user/entities/Role';
import { z } from 'zod';

const CreateSubscriptionSchema = z.object({
  tier: z.enum(['BASIC', 'PRO', 'ENTERPRISE']),
  billingCycle: z.enum(['MONTHLY', 'YEARLY']),
  autoRenew: z.boolean().default(false)
});

const CancelSubscriptionSchema = z.object({
  subscriptionId: z.string().uuid()
});

export class SubscriptionManagementController {
  constructor(
    private createSubscriptionUseCase: CreateSubscriptionUseCase,
    private cancelSubscriptionUseCase: CancelSubscriptionUseCase
  ) {}

  async createSubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = CreateSubscriptionSchema.safeParse(req.body);
      
      if (!validation.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
        return;
      }

      const { tier, billingCycle, autoRenew } = validation.data;
      const userId = req.userId!;
      const userRole = (req.userRole as Role) || Role.USER;

      const response = await this.createSubscriptionUseCase.execute({
        userId,
        tier,
        billingCycle: billingCycle as BillingCycle,
        autoRenew,
        requestingUserId: userId,
        requestingUserRole: userRole
      });

      res.status(201).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelSubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = CancelSubscriptionSchema.safeParse(req.body);
      
      if (!validation.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
        return;
      }

      const { subscriptionId } = validation.data;
      const userId = req.userId!;
      const userRole = (req.userRole as Role) || Role.USER;

      const response = await this.cancelSubscriptionUseCase.execute({
        subscriptionId,
        requestingUserId: userId,
        requestingUserRole: userRole
      });

      res.status(200).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }

  async getMySubscriptions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      
      // This would use a GetSubscriptionsUseCase in a complete implementation
      res.status(200).json({
        data: {
          message: 'Get subscriptions endpoint - to be implemented'
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
