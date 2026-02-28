import { ISubscriptionManagementRepository } from '../../../domain/subscription/repositories/ISubscriptionManagementRepository';
import { SubscriptionPolicy } from '../../../domain/subscription/policies/SubscriptionPolicy';
import { Role } from '../../../domain/user/entities/Role';

export interface CancelSubscriptionRequest {
  subscriptionId: string;
  requestingUserId: string;
  requestingUserRole: Role;
}

export interface CancelSubscriptionResponse {
  subscriptionId: string;
  status: string;
  endDate: Date;
  message: string;
}

export class CancelSubscriptionUseCase {
  constructor(
    private subscriptionRepository: ISubscriptionManagementRepository
  ) {}

  async execute(request: CancelSubscriptionRequest): Promise<CancelSubscriptionResponse> {
    const { subscriptionId, requestingUserId, requestingUserRole } = request;

    // Find subscription
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Authorization check
    if (!SubscriptionPolicy.canCancelSubscription(subscription, requestingUserId, requestingUserRole)) {
      throw new Error('Unauthorized to cancel this subscription');
    }

    // Cancel subscription
    const cancelledSubscription = subscription.cancel();
    await this.subscriptionRepository.update(cancelledSubscription);

    return {
      subscriptionId: cancelledSubscription.id,
      status: cancelledSubscription.status,
      endDate: cancelledSubscription.endDate,
      message: 'Subscription cancelled. Access will continue until the end of the current billing cycle.'
    };
  }
}
