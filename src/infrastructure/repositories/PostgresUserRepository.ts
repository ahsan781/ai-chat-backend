import { IUserRepository } from '../../domain/user/repositories/IUserRepository';
import { User } from '../../domain/user/entities/User';
import { DatabaseConnection } from '../database/connection';

export class PostgresUserRepository implements IUserRepository {
  private db = DatabaseConnection.getInstance();

  async save(user: User): Promise<void> {
    const query = `
      INSERT INTO users (id, email, password_hash, role, created_at)
      VALUES ($1, $2, $3, $4, $5)
    `;
    
    await this.db.query(query, [
      user.id,
      user.email,
      user.passwordHash,
      user.role || 'USER',
      user.createdAt
    ]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT id, email, password_hash, role, created_at
      FROM users
      WHERE email = $1
    `;
    
    const result = await this.db.query(query, [email]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new User(row.id, row.email, row.password_hash, row.created_at, row.role);
  }

  async findById(id: string): Promise<User | null> {
    const query = `
      SELECT id, email, password_hash, role, created_at
      FROM users
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return new User(row.id, row.email, row.password_hash, row.created_at, row.role);
  }
}
