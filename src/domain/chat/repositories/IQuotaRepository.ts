import { UserQuota } from '../entities/UserQuota';

export interface IQuotaRepository {
  findByUserId(userId: string): Promise<UserQuota | null>;
  save(quota: UserQuota): Promise<void>;
  incrementUsageAtomic(userId: string): Promise<boolean>;
}
