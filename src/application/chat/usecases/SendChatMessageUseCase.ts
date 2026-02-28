import { ChatMessage } from '../../../domain/chat/entities/ChatMessage';
import { UserQuota } from '../../../domain/chat/entities/UserQuota';
import { IChatRepository } from '../../../domain/chat/repositories/IChatRepository';
import { IQuotaRepository } from '../../../domain/chat/repositories/IQuotaRepository';
import { ISubscriptionRepository } from '../../../domain/subscription/repositories/ISubscriptionRepository';
import { OpenAIService } from '../../../infrastructure/services/OpenAIService';
import { QuotaExhaustedError } from '../../../domain/errors/QuotaExhaustedError';
import { v4 as uuidv4 } from 'uuid';

export interface SendChatMessageRequest {
  userId: string;
  question: string;
}

export interface SendChatMessageResponse {
  id: string;
  question: string;
  answer: string;
  tokenUsage: number;
  createdAt: Date;
}

export class SendChatMessageUseCase {
  constructor(
    private chatRepository: IChatRepository,
    private quotaRepository: IQuotaRepository,
    private subscriptionRepository: ISubscriptionRepository,
    private openAIService: OpenAIService
  ) {}

  async execute(request: SendChatMessageRequest): Promise<SendChatMessageResponse> {
    const { userId, question } = request;

    // Check and deduct quota atomically
    const hasQuota = await this.checkAndDeductQuota(userId);
    if (!hasQuota) {
      throw new QuotaExhaustedError('No available quota. Please purchase a subscription bundle.');
    }

    // Get AI response
    const aiResponse = await this.openAIService.generateResponse(question);

    // Save chat message
    const chatMessage = ChatMessage.create(
      uuidv4(),
      userId,
      question,
      aiResponse.answer,
      aiResponse.tokenUsage
    );

    await this.chatRepository.save(chatMessage);

    return {
      id: chatMessage.id,
      question: chatMessage.question,
      answer: chatMessage.answer,
      tokenUsage: chatMessage.tokenUsage,
      createdAt: chatMessage.createdAt
    };
  }

  private async checkAndDeductQuota(userId: string): Promise<boolean> {
    const currentMonth = new Date().toISOString().slice(0, 7);

    // Try free quota first
    let quota = await this.quotaRepository.findByUserId(userId);
    
    if (!quota) {
      quota = await this.createInitialQuota(userId);
    }

    // Reset if new month
    if (quota.needsReset(currentMonth)) {
      quota = quota.reset(currentMonth);
      await this.quotaRepository.save(quota);
    }

    // Try to use free quota
    if (quota.hasFreeQuota()) {
      const success = await this.quotaRepository.incrementUsageAtomic(userId);
      return success;
    }

    // Try subscription bundles
    const bundle = await this.subscriptionRepository.findBundleWithHighestQuota(userId);
    
    if (!bundle || !bundle.hasQuota() || bundle.isExpired()) {
      return false;
    }

    // Deduct from bundle atomically
    return await this.subscriptionRepository.decrementQuotaAtomic(bundle.id);
  }

  private async createInitialQuota(userId: string) {
    const quota = UserQuota.create(userId);
    await this.quotaRepository.save(quota);
    return quota;
  }
}
