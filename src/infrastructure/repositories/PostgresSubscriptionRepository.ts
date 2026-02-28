import { ISubscriptionRepository } from '../../domain/subscription/repositories/ISubscriptionRepository';
import { SubscriptionBundle, BundleTier } from '../../domain/subscription/entities/SubscriptionBundle';
import { DatabaseConnection } from '../database/connection';

export class PostgresSubscriptionRepository implements ISubscriptionRepository {
  private db = DatabaseConnection.getInstance();

  async save(bundle: SubscriptionBundle): Promise<void> {
    const query = `
      INSERT INTO subscription_bundles 
      (id, user_id, tier, total_responses, remaining_responses, purchased_at, expires_at, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id)
      DO UPDATE SET
        remaining_responses = $5,
        is_active = $8
    `;
    
    await this.db.query(query, [
      bundle.id,
      bundle.userId,
      bundle.tier,
      bundle.totalResponses,
      bundle.remainingResponses,
      bundle.purchasedAt,
      bundle.expiresAt,
      bundle.isActive
    ]);
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionBundle[]> {
    const query = `
      SELECT id, user_id, tier, total_responses, remaining_responses, 
             purchased_at, expires_at, is_active
      FROM subscription_bundles
      WHERE user_id = $1 AND is_active = true
      ORDER BY remaining_responses DESC
    `;
    
    const result = await this.db.query(query, [userId]);
    
    return result.rows.map(row => new SubscriptionBundle(
      row.id,
      row.user_id,
      row.tier as BundleTier,
      row.total_responses,
      row.remaining_responses,
      row.purchased_at,
      row.expires_at,
      row.is_active
    ));
  }

  async findById(id: string): Promise<SubscriptionBundle | null> {
    const query = `
      SELECT id, user_id, tier, total_responses, remaining_responses,
             purchased_at, expires_at, is_active
      FROM subscription_bundles
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new SubscriptionBundle(
      row.id,
      row.user_id,
      row.tier as BundleTier,
      row.total_responses,
      row.remaining_responses,
      row.purchased_at,
      row.expires_at,
      row.is_active
    );
  }

  async decrementQuotaAtomic(bundleId: string): Promise<boolean> {
    const client = await this.db.getClient();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE subscription_bundles
        SET remaining_responses = remaining_responses - 1
        WHERE id = $1 
          AND is_active = true
          AND (tier = 'ENTERPRISE' OR remaining_responses > 0)
          AND (expires_at IS NULL OR expires_at > NOW())
        RETURNING id
      `;
      
      const result = await client.query(query, [bundleId]);
      
      await client.query('COMMIT');
      
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findBundleWithHighestQuota(userId: string): Promise<SubscriptionBundle | null> {
    const query = `
      SELECT id, user_id, tier, total_responses, remaining_responses,
             purchased_at, expires_at, is_active
      FROM subscription_bundles
      WHERE user_id = $1 
        AND is_active = true
        AND (expires_at IS NULL OR expires_at > NOW())
        AND (tier = 'ENTERPRISE' OR remaining_responses > 0)
      ORDER BY 
        CASE WHEN tier = 'ENTERPRISE' THEN 1 ELSE 0 END DESC,
        remaining_responses DESC
      LIMIT 1
    `;
    
    const result = await this.db.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new SubscriptionBundle(
      row.id,
      row.user_id,
      row.tier as BundleTier,
      row.total_responses,
      row.remaining_responses,
      row.purchased_at,
      row.expires_at,
      row.is_active
    );
  }
}
