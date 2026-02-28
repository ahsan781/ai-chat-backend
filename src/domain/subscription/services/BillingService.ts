import { Subscription } from '../entities/Subscription';
import { logger } from '../../../infrastructure/logging/logger';

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export class BillingService {
  private failureRate: number;

  constructor(failureRate: number = 0.2) {
    this.failureRate = failureRate; // 20% failure rate by default
  }

  async processPayment(subscription: Subscription): Promise<PaymentResult> {
    // Simulate payment processing delay
    await this.simulateDelay();

    // Random payment failure
    const shouldFail = Math.random() < this.failureRate;

    if (shouldFail) {
      logger.warn('Payment failed', {
        subscriptionId: subscription.id,
        userId: subscription.userId,
        amount: subscription.price
      });

      return {
        success: false,
        error: 'Payment processing failed. Please check your payment method.'
      };
    }

    const transactionId = this.generateTransactionId();

    logger.info('Payment processed successfully', {
      subscriptionId: subscription.id,
      userId: subscription.userId,
      amount: subscription.price,
      transactionId
    });

    return {
      success: true,
      transactionId
    };
  }

  private async simulateDelay(): Promise<void> {
    const delay = Math.random() * 1000 + 500; // 500-1500ms
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  private generateTransactionId(): string {
    return `TXN-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }
}
