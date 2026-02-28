export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export class Subscription {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly tier: string,
    public readonly maxMessages: number,
    public readonly price: number,
    public readonly billingCycle: BillingCycle,
    public readonly autoRenew: boolean,
    public readonly startDate: Date,
    public readonly endDate: Date,
    public readonly renewalDate: Date | null,
    public readonly status: SubscriptionStatus,
    public readonly messagesUsed: number = 0,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(
    id: string,
    userId: string,
    tier: string,
    maxMessages: number,
    price: number,
    billingCycle: BillingCycle,
    autoRenew: boolean
  ): Subscription {
    const startDate = new Date();
    const endDate = this.calculateEndDate(startDate, billingCycle);
    const renewalDate = autoRenew ? endDate : null;

    return new Subscription(
      id,
      userId,
      tier,
      maxMessages,
      price,
      billingCycle,
      autoRenew,
      startDate,
      endDate,
      renewalDate,
      SubscriptionStatus.ACTIVE,
      0
    );
  }

  static calculateEndDate(startDate: Date, billingCycle: BillingCycle): Date {
    const endDate = new Date(startDate);
    if (billingCycle === BillingCycle.MONTHLY) {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    return endDate;
  }

  isActive(): boolean {
    return this.status === SubscriptionStatus.ACTIVE && new Date() < this.endDate;
  }

  hasMessagesAvailable(): boolean {
    return this.messagesUsed < this.maxMessages;
  }

  canRenew(): boolean {
    return this.autoRenew && this.status === SubscriptionStatus.ACTIVE;
  }

  cancel(): Subscription {
    return new Subscription(
      this.id,
      this.userId,
      this.tier,
      this.maxMessages,
      this.price,
      this.billingCycle,
      false,
      this.startDate,
      this.endDate,
      null,
      SubscriptionStatus.CANCELLED,
      this.messagesUsed,
      this.createdAt,
      new Date()
    );
  }

  renew(): Subscription {
    const newStartDate = this.endDate;
    const newEndDate = Subscription.calculateEndDate(newStartDate, this.billingCycle);
    const newRenewalDate = this.autoRenew ? newEndDate : null;

    return new Subscription(
      this.id,
      this.userId,
      this.tier,
      this.maxMessages,
      this.price,
      this.billingCycle,
      this.autoRenew,
      newStartDate,
      newEndDate,
      newRenewalDate,
      SubscriptionStatus.ACTIVE,
      0,
      this.createdAt,
      new Date()
    );
  }

  markInactive(): Subscription {
    return new Subscription(
      this.id,
      this.userId,
      this.tier,
      this.maxMessages,
      this.price,
      this.billingCycle,
      this.autoRenew,
      this.startDate,
      this.endDate,
      this.renewalDate,
      SubscriptionStatus.INACTIVE,
      this.messagesUsed,
      this.createdAt,
      new Date()
    );
  }

  incrementUsage(): Subscription {
    return new Subscription(
      this.id,
      this.userId,
      this.tier,
      this.maxMessages,
      this.price,
      this.billingCycle,
      this.autoRenew,
      this.startDate,
      this.endDate,
      this.renewalDate,
      this.status,
      this.messagesUsed + 1,
      this.createdAt,
      new Date()
    );
  }
}
