import { Router } from 'express';
import { advancedAuthMiddleware } from '../middleware/advancedAuthMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';
import { rateLimitMiddleware } from '../middleware/rateLimitMiddleware';
import { Role } from '../../../domain/user/entities/Role';

// Repositories
import { PostgresUserRepository } from '../../repositories/PostgresUserRepository';
import { PostgresSubscriptionManagementRepository } from '../../repositories/PostgresSubscriptionManagementRepository';

// Use Cases
import { CreateSubscriptionUseCase } from '../../../application/subscription/usecases/CreateSubscriptionUseCase';
import { CancelSubscriptionUseCase } from '../../../application/subscription/usecases/CancelSubscriptionUseCase';
import { RenewSubscriptionsUseCase } from '../../../application/subscription/usecases/RenewSubscriptionsUseCase';

// Services
import { BillingService } from '../../../domain/subscription/services/BillingService';

// Controllers
import { OAuthController } from '../controllers/OAuthController';
import { SubscriptionManagementController } from '../controllers/SubscriptionManagementController';

export const setupModule2Routes = (): Router => {
  const router = Router();

  // Initialize repositories
  const userRepository = new PostgresUserRepository();
  const subscriptionRepository = new PostgresSubscriptionManagementRepository();

  // Initialize services
  const billingService = new BillingService();

  // Initialize use cases
  const createSubscriptionUseCase = new CreateSubscriptionUseCase(subscriptionRepository);
  const cancelSubscriptionUseCase = new CancelSubscriptionUseCase(subscriptionRepository);
  const renewSubscriptionsUseCase = new RenewSubscriptionsUseCase(subscriptionRepository, billingService);

  // Initialize controllers
  const oauthController = new OAuthController(userRepository);
  const subscriptionController = new SubscriptionManagementController(
    createSubscriptionUseCase,
    cancelSubscriptionUseCase
  );

  // OAuth routes (public, with rate limiting - NO auth required)
  router.get(
    '/oauth/authorize',
    rateLimitMiddleware.byIP('auth'),
    (req, res) => oauthController.authorize(req, res)
  );

  router.post(
    '/oauth/callback',
    rateLimitMiddleware.byIP('auth'),
    (req, res, next) => oauthController.callback(req, res, next)
  );

  router.post(
    '/oauth/refresh',
    rateLimitMiddleware.byIP('auth'),
    (req, res, next) => oauthController.refresh(req, res, next)
  );

  // Subscription routes (protected, with rate limiting)
  router.post(
    '/subscriptions/create',
    rateLimitMiddleware.combined('subscription'),
    advancedAuthMiddleware.authenticate,
    roleMiddleware.requireUser(),
    (req, res, next) => subscriptionController.createSubscription(req, res, next)
  );

  router.post(
    '/subscriptions/cancel',
    rateLimitMiddleware.combined('subscription'),
    advancedAuthMiddleware.authenticate,
    roleMiddleware.requireUser(),
    (req, res, next) => subscriptionController.cancelSubscription(req, res, next)
  );

  router.get(
    '/subscriptions/my',
    rateLimitMiddleware.combined('subscription'),
    advancedAuthMiddleware.authenticate,
    roleMiddleware.requireUser(),
    (req, res, next) => subscriptionController.getMySubscriptions(req, res, next)
  );

  // Admin routes (admin only)
  router.post(
    '/admin/subscriptions/renew',
    rateLimitMiddleware.combined('subscription'),
    advancedAuthMiddleware.authenticate,
    roleMiddleware.requireAdmin(),
    async (req, res, next) => {
      try {
        const result = await renewSubscriptionsUseCase.execute();
        res.status(200).json({ data: result });
      } catch (error) {
        next(error);
      }
    }
  );

  return router;
};
