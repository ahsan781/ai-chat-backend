import { Subscription } from '../entities/Subscription';

export interface ISubscriptionManagementRepository {
  save(subscription: Subscription): Promise<void>;
  findById(id: string): Promise<Subscription | null>;
  findByUserId(userId: string): Promise<Subscription[]>;
  findActiveByUserId(userId: string): Promise<Subscription | null>;
  findExpiredSubscriptions(): Promise<Subscription[]>;
  findSubscriptionsForRenewal(): Promise<Subscription[]>;
  update(subscription: Subscription): Promise<void>;
  delete(id: string): Promise<void>;
}
