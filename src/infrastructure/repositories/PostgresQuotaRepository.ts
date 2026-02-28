import { IQuotaRepository } from '../../domain/chat/repositories/IQuotaRepository';
import { UserQuota } from '../../domain/chat/entities/UserQuota';
import { DatabaseConnection } from '../database/connection';

export class PostgresQuotaRepository implements IQuotaRepository {
  private db = DatabaseConnection.getInstance();

  async findByUserId(userId: string): Promise<UserQuota | null> {
    const query = `
      SELECT user_id, free_messages_used, free_messages_limit, current_month
      FROM user_quotas
      WHERE user_id = $1
    `;
    
    const result = await this.db.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new UserQuota(
      row.user_id,
      row.free_messages_used,
      row.free_messages_limit,
      row.current_month
    );
  }

  async save(quota: UserQuota): Promise<void> {
    const query = `
      INSERT INTO user_quotas (user_id, free_messages_used, free_messages_limit, current_month)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id)
      DO UPDATE SET
        free_messages_used = $2,
        free_messages_limit = $3,
        current_month = $4
    `;
    
    await this.db.query(query, [
      quota.userId,
      quota.freeMessagesUsed,
      quota.freeMessagesLimit,
      quota.currentMonth
    ]);
  }

  async incrementUsageAtomic(userId: string): Promise<boolean> {
    const client = await this.db.getClient();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE user_quotas
        SET free_messages_used = free_messages_used + 1
        WHERE user_id = $1 AND free_messages_used < free_messages_limit
        RETURNING user_id
      `;
      
      const result = await client.query(query, [userId]);
      
      await client.query('COMMIT');
      
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
