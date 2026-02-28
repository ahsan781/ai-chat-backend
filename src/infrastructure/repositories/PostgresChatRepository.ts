import { IChatRepository } from '../../domain/chat/repositories/IChatRepository';
import { ChatMessage } from '../../domain/chat/entities/ChatMessage';
import { DatabaseConnection } from '../database/connection';

export class PostgresChatRepository implements IChatRepository {
  private db = DatabaseConnection.getInstance();

  async save(message: ChatMessage): Promise<void> {
    const query = `
      INSERT INTO chat_messages (id, user_id, question, answer, token_usage, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;
    
    await this.db.query(query, [
      message.id,
      message.userId,
      message.question,
      message.answer,
      message.tokenUsage,
      message.createdAt
    ]);
  }

  async findByUserId(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    const query = `
      SELECT id, user_id, question, answer, token_usage, created_at
      FROM chat_messages
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    
    const result = await this.db.query(query, [userId, limit]);
    
    return result.rows.map(row => new ChatMessage(
      row.id,
      row.user_id,
      row.question,
      row.answer,
      row.token_usage,
      row.created_at
    ));
  }

  async findById(id: string): Promise<ChatMessage | null> {
    const query = `
      SELECT id, user_id, question, answer, token_usage, created_at
      FROM chat_messages
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new ChatMessage(
      row.id,
      row.user_id,
      row.question,
      row.answer,
      row.token_usage,
      row.created_at
    );
  }
}
