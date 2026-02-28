import { SubscriptionBundle, BundleTier } from '../../../domain/subscription/entities/SubscriptionBundle';
import { ISubscriptionRepository } from '../../../domain/subscription/repositories/ISubscriptionRepository';
import { v4 as uuidv4 } from 'uuid';

export interface PurchaseBundleRequest {
  userId: string;
  tier: BundleTier;
}

export interface PurchaseBundleResponse {
  bundleId: string;
  tier: BundleTier;
  totalResponses: number;
  remainingResponses: number;
  purchasedAt: Date;
  expiresAt: Date | null;
}

export class PurchaseBundleUseCase {
  constructor(private subscriptionRepository: ISubscriptionRepository) {}

  async execute(request: PurchaseBundleRequest): Promise<PurchaseBundleResponse> {
    const { userId, tier } = request;

    const bundle = SubscriptionBundle.create(uuidv4(), userId, tier);
    
    await this.subscriptionRepository.save(bundle);

    return {
      bundleId: bundle.id,
      tier: bundle.tier,
      totalResponses: bundle.totalResponses,
      remainingResponses: bundle.remainingResponses,
      purchasedAt: bundle.purchasedAt,
      expiresAt: bundle.expiresAt
    };
  }
}
