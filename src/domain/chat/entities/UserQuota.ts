export class UserQuota {
  constructor(
    public readonly userId: string,
    public readonly freeMessagesUsed: number,
    public readonly freeMessagesLimit: number,
    public readonly currentMonth: string
  ) {}

  hasFreeQuota(): boolean {
    return this.freeMessagesUsed < this.freeMessagesLimit;
  }

  incrementUsage(): UserQuota {
    return new UserQuota(
      this.userId,
      this.freeMessagesUsed + 1,
      this.freeMessagesLimit,
      this.currentMonth
    );
  }

  static create(userId: string): UserQuota {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    return new UserQuota(userId, 0, 3, currentMonth);
  }

  needsReset(currentMonth: string): boolean {
    return this.currentMonth !== currentMonth;
  }

  reset(currentMonth: string): UserQuota {
    return new UserQuota(this.userId, 0, this.freeMessagesLimit, currentMonth);
  }
}
