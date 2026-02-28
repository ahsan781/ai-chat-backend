export interface AIResponse {
  answer: string;
  tokenUsage: number;
}

export class OpenAIService {
  private readonly latencyMs: number;

  constructor() {
    this.latencyMs = parseInt(process.env.OPENAI_MOCK_LATENCY_MS || '1500');
  }

  async generateResponse(question: string): Promise<AIResponse> {
    // Simulate API latency
    await this.simulateLatency();

    // Mock response generation
    const answer = this.generateMockAnswer(question);
    const tokenUsage = this.calculateTokenUsage(question, answer);

    return { answer, tokenUsage };
  }

  private async simulateLatency(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, this.latencyMs));
  }

  private generateMockAnswer(question: string): string {
    const responses = [
      `Based on your question about "${question}", here's a comprehensive answer...`,
      `That's an interesting question. Let me explain...`,
      `I understand you're asking about "${question}". Here's what I can tell you...`,
      `Great question! The answer involves several key points...`
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    return `${randomResponse} This is a mocked OpenAI response for demonstration purposes.`;
  }

  private calculateTokenUsage(question: string, answer: string): number {
    // Simple token estimation: ~4 characters per token
    const totalChars = question.length + answer.length;
    return Math.ceil(totalChars / 4);
  }
}
