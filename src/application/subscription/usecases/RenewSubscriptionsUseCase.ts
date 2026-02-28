import { ISubscriptionManagementRepository } from '../../../domain/subscription/repositories/ISubscriptionManagementRepository';
import { BillingService } from '../../../domain/subscription/services/BillingService';
import { logger } from '../../../infrastructure/logging/logger';

export interface RenewalResult {
  totalProcessed: number;
  successful: number;
  failed: number;
  details: Array<{
    subscriptionId: string;
    userId: string;
    success: boolean;
    error?: string;
  }>;
}

export class RenewSubscriptionsUseCase {
  constructor(
    private subscriptionRepository: ISubscriptionManagementRepository,
    private billingService: BillingService
  ) {}

  async execute(): Promise<RenewalResult> {
    logger.info('Starting subscription renewal process');

    const subscriptionsToRenew = await this.subscriptionRepository.findSubscriptionsForRenewal();
    
    const result: RenewalResult = {
      totalProcessed: subscriptionsToRenew.length,
      successful: 0,
      failed: 0,
      details: []
    };

    for (const subscription of subscriptionsToRenew) {
      try {
        // Process payment
        const paymentResult = await this.billingService.processPayment(subscription);

        if (paymentResult.success) {
          // Renew subscription
          const renewedSubscription = subscription.renew();
          await this.subscriptionRepository.update(renewedSubscription);

          result.successful++;
          result.details.push({
            subscriptionId: subscription.id,
            userId: subscription.userId,
            success: true
          });

          logger.info('Subscription renewed successfully', {
            subscriptionId: subscription.id,
            userId: subscription.userId,
            transactionId: paymentResult.transactionId
          });
        } else {
          // Mark subscription as inactive
          const inactiveSubscription = subscription.markInactive();
          await this.subscriptionRepository.update(inactiveSubscription);

          result.failed++;
          result.details.push({
            subscriptionId: subscription.id,
            userId: subscription.userId,
            success: false,
            error: paymentResult.error
          });

          logger.warn('Subscription renewal failed', {
            subscriptionId: subscription.id,
            userId: subscription.userId,
            error: paymentResult.error
          });
        }
      } catch (error) {
        result.failed++;
        result.details.push({
          subscriptionId: subscription.id,
          userId: subscription.userId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });

        logger.error('Error processing subscription renewal', {
          subscriptionId: subscription.id,
          error
        });
      }
    }

    logger.info('Subscription renewal process completed', result);

    return result;
  }
}
