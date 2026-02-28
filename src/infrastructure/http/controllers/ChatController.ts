import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { SendChatMessageUseCase } from '../../../application/chat/usecases/SendChatMessageUseCase';
import { z } from 'zod';

const SendMessageSchema = z.object({
  question: z.string().min(1).max(1000)
});

export class ChatController {
  constructor(private sendChatMessageUseCase: SendChatMessageUseCase) {}

  async sendMessage(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = SendMessageSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
      }

      const { question } = validation.data;
      const userId = req.userId!;

      const response = await this.sendChatMessageUseCase.execute({
        userId,
        question
      });

      res.status(200).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }
}
