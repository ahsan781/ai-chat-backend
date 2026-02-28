export class ChatMessage {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly question: string,
    public readonly answer: string,
    public readonly tokenUsage: number,
    public readonly createdAt: Date
  ) {}

  static create(
    id: string,
    userId: string,
    question: string,
    answer: string,
    tokenUsage: number
  ): ChatMessage {
    return new ChatMessage(id, userId, question, answer, tokenUsage, new Date());
  }
}
