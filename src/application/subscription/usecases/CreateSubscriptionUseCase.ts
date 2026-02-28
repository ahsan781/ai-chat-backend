import { ISubscriptionManagementRepository } from '../../../domain/subscription/repositories/ISubscriptionManagementRepository';
import { Subscription, BillingCycle } from '../../../domain/subscription/entities/Subscription';
import { SubscriptionPolicy } from '../../../domain/subscription/policies/SubscriptionPolicy';
import { Role } from '../../../domain/user/entities/Role';
import { v4 as uuidv4 } from 'uuid';

export interface CreateSubscriptionRequest {
  userId: string;
  tier: string;
  billingCycle: BillingCycle;
  autoRenew: boolean;
  requestingUserId: string;
  requestingUserRole: Role;
}

export interface CreateSubscriptionResponse {
  subscriptionId: string;
  tier: string;
  maxMessages: number;
  price: number;
  billingCycle: BillingCycle;
  startDate: Date;
  endDate: Date;
  status: string;
}

export class CreateSubscriptionUseCase {
  private tierPricing = {
    BASIC: { monthly: 9.99, yearly: 99.99, maxMessages: 100 },
    PRO: { monthly: 29.99, yearly: 299.99, maxMessages: 1000 },
    ENTERPRISE: { monthly: 99.99, yearly: 999.99, maxMessages: -1 } // unlimited
  };

  constructor(
    private subscriptionRepository: ISubscriptionManagementRepository
  ) {}

  async execute(request: CreateSubscriptionRequest): Promise<CreateSubscriptionResponse> {
    const { userId, tier, billingCycle, autoRenew, requestingUserId, requestingUserRole } = request;

    // Authorization check
    if (!SubscriptionPolicy.canCreateSubscription(userId, requestingUserId, requestingUserRole)) {
      throw new Error('Unauthorized to create subscription for this user');
    }

    // Check if user already has an active subscription
    const existingSubscription = await this.subscriptionRepository.findActiveByUserId(userId);
    if (existingSubscription) {
      throw new Error('User already has an active subscription');
    }

    // Get pricing
    const pricing = this.tierPricing[tier as keyof typeof this.tierPricing];
    if (!pricing) {
      throw new Error('Invalid subscription tier');
    }

    const price = billingCycle === BillingCycle.MONTHLY ? pricing.monthly : pricing.yearly;
    const maxMessages = pricing.maxMessages;

    // Create subscription
    const subscription = Subscription.create(
      uuidv4(),
      userId,
      tier,
      maxMessages,
      price,
      billingCycle,
      autoRenew
    );

    await this.subscriptionRepository.save(subscription);

    return {
      subscriptionId: subscription.id,
      tier: subscription.tier,
      maxMessages: subscription.maxMessages,
      price: subscription.price,
      billingCycle: subscription.billingCycle,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      status: subscription.status
    };
  }
}
