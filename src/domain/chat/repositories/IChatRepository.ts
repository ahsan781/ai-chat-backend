import { ChatMessage } from '../entities/ChatMessage';

export interface IChatRepository {
  save(message: ChatMessage): Promise<void>;
  findByUserId(userId: string, limit?: number): Promise<ChatMessage[]>;
  findById(id: string): Promise<ChatMessage | null>;
}
