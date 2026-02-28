import { ISubscriptionManagementRepository } from '../../domain/subscription/repositories/ISubscriptionManagementRepository';
import { Subscription, BillingCycle, SubscriptionStatus } from '../../domain/subscription/entities/Subscription';
import { DatabaseConnection } from '../database/connection';

export class PostgresSubscriptionManagementRepository implements ISubscriptionManagementRepository {
  private db = DatabaseConnection.getInstance();

  async save(subscription: Subscription): Promise<void> {
    const query = `
      INSERT INTO subscriptions (
        id, user_id, tier, max_messages, messages_used, price, billing_cycle,
        auto_renew, start_date, end_date, renewal_date, status, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `;

    await this.db.query(query, [
      subscription.id,
      subscription.userId,
      subscription.tier,
      subscription.maxMessages,
      subscription.messagesUsed,
      subscription.price,
      subscription.billingCycle,
      subscription.autoRenew,
      subscription.startDate,
      subscription.endDate,
      subscription.renewalDate,
      subscription.status,
      subscription.createdAt,
      subscription.updatedAt
    ]);
  }

  async findById(id: string): Promise<Subscription | null> {
    const query = `
      SELECT * FROM subscriptions WHERE id = $1
    `;

    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToEntity(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Subscription[]> {
    const query = `
      SELECT * FROM subscriptions 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;

    const result = await this.db.query(query, [userId]);
    return result.rows.map(row => this.mapToEntity(row));
  }

  async findActiveByUserId(userId: string): Promise<Subscription | null> {
    const query = `
      SELECT * FROM subscriptions 
      WHERE user_id = $1 
        AND status = 'ACTIVE'
        AND end_date > NOW()
      ORDER BY end_date DESC
      LIMIT 1
    `;

    const result = await this.db.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToEntity(result.rows[0]);
  }

  async findExpiredSubscriptions(): Promise<Subscription[]> {
    const query = `
      SELECT * FROM subscriptions 
      WHERE status = 'ACTIVE'
        AND end_date < NOW()
    `;

    const result = await this.db.query(query);
    return result.rows.map(row => this.mapToEntity(row));
  }

  async findSubscriptionsForRenewal(): Promise<Subscription[]> {
    const query = `
      SELECT * FROM subscriptions 
      WHERE status = 'ACTIVE'
        AND auto_renew = TRUE
        AND renewal_date IS NOT NULL
        AND renewal_date <= NOW()
    `;

    const result = await this.db.query(query);
    return result.rows.map(row => this.mapToEntity(row));
  }

  async update(subscription: Subscription): Promise<void> {
    const query = `
      UPDATE subscriptions 
      SET 
        tier = $2,
        max_messages = $3,
        messages_used = $4,
        price = $5,
        billing_cycle = $6,
        auto_renew = $7,
        start_date = $8,
        end_date = $9,
        renewal_date = $10,
        status = $11,
        updated_at = $12
      WHERE id = $1
    `;

    await this.db.query(query, [
      subscription.id,
      subscription.tier,
      subscription.maxMessages,
      subscription.messagesUsed,
      subscription.price,
      subscription.billingCycle,
      subscription.autoRenew,
      subscription.startDate,
      subscription.endDate,
      subscription.renewalDate,
      subscription.status,
      subscription.updatedAt
    ]);
  }

  async delete(id: string): Promise<void> {
    const query = `DELETE FROM subscriptions WHERE id = $1`;
    await this.db.query(query, [id]);
  }

  private mapToEntity(row: any): Subscription {
    return new Subscription(
      row.id,
      row.user_id,
      row.tier,
      row.max_messages,
      row.price,
      row.billing_cycle as BillingCycle,
      row.auto_renew,
      row.start_date,
      row.end_date,
      row.renewal_date,
      row.status as SubscriptionStatus,
      row.messages_used,
      row.created_at,
      row.updated_at
    );
  }
}
