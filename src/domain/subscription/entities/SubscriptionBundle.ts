export enum BundleTier {
  BASIC = 'BASIC',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE'
}

export class SubscriptionBundle {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly tier: BundleTier,
    public readonly totalResponses: number,
    public readonly remainingResponses: number,
    public readonly purchasedAt: Date,
    public readonly expiresAt: Date | null,
    public readonly isActive: boolean
  ) {}

  static create(
    id: string,
    userId: string,
    tier: BundleTier,
    purchasedAt: Date = new Date()
  ): SubscriptionBundle {
    const responseLimit = this.getResponseLimit(tier);
    const expiresAt = tier === BundleTier.ENTERPRISE ? null : new Date(purchasedAt.getTime() + 30 * 24 * 60 * 60 * 1000);

    return new SubscriptionBundle(
      id,
      userId,
      tier,
      responseLimit,
      responseLimit,
      purchasedAt,
      expiresAt,
      true
    );
  }

  static getResponseLimit(tier: BundleTier): number {
    switch (tier) {
      case BundleTier.BASIC:
        return 10;
      case BundleTier.PRO:
        return 100;
      case BundleTier.ENTERPRISE:
        return -1; // unlimited
    }
  }

  hasQuota(): boolean {
    return this.tier === BundleTier.ENTERPRISE || this.remainingResponses > 0;
  }

  isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
  }

  decrementQuota(): SubscriptionBundle {
    if (this.tier === BundleTier.ENTERPRISE) {
      return this;
    }

    return new SubscriptionBundle(
      this.id,
      this.userId,
      this.tier,
      this.totalResponses,
      this.remainingResponses - 1,
      this.purchasedAt,
      this.expiresAt,
      this.isActive
    );
  }
}
