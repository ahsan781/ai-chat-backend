import { Subscription, SubscriptionStatus } from '../entities/Subscription';
import { Role } from '../../user/entities/Role';

export class SubscriptionPolicy {
  static canCreateSubscription(userId: string, requestingUserId: string, role: Role): boolean {
    // Users can create subscriptions for themselves
    // Admins can create subscriptions for anyone
    return userId === requestingUserId || role === Role.ADMIN;
  }

  static canViewSubscription(subscription: Subscription, requestingUserId: string, role: Role): boolean {
    // Users can view their own subscriptions
    // Admins can view all subscriptions
    return subscription.userId === requestingUserId || role === Role.ADMIN;
  }

  static canCancelSubscription(subscription: Subscription, requestingUserId: string, role: Role): boolean {
    // Users can cancel their own active subscriptions
    // Admins can cancel any subscription
    if (role === Role.ADMIN) return true;
    
    return subscription.userId === requestingUserId && 
           subscription.status === SubscriptionStatus.ACTIVE;
  }

  static canRenewSubscription(subscription: Subscription): boolean {
    return subscription.canRenew();
  }

  static canUseSubscription(subscription: Subscription): boolean {
    return subscription.isActive() && subscription.hasMessagesAvailable();
  }
}
