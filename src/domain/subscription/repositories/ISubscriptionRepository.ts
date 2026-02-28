import { SubscriptionBundle } from '../entities/SubscriptionBundle';

export interface ISubscriptionRepository {
  save(bundle: SubscriptionBundle): Promise<void>;
  findActiveByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findById(id: string): Promise<SubscriptionBundle | null>;
  decrementQuotaAtomic(bundleId: string): Promise<boolean>;
  findBundleWithHighestQuota(userId: string): Promise<SubscriptionBundle | null>;
}
