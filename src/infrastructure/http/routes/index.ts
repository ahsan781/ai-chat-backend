import { Express, Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { rateLimitMiddleware } from '../middleware/rateLimitMiddleware';
import { ChatController } from '../controllers/ChatController';
import { AuthController } from '../controllers/AuthController';
import { setupModule2Routes } from './module2Routes';

// Repositories
import { PostgresChatRepository } from '../../repositories/PostgresChatRepository';
import { PostgresQuotaRepository } from '../../repositories/PostgresQuotaRepository';
import { PostgresSubscriptionRepository } from '../../repositories/PostgresSubscriptionRepository';
import { PostgresUserRepository } from '../../repositories/PostgresUserRepository';

// Use Cases
import { SendChatMessageUseCase } from '../../../application/chat/usecases/SendChatMessageUseCase';
import { RegisterUserUseCase } from '../../../application/auth/usecases/RegisterUserUseCase';
import { LoginUserUseCase } from '../../../application/auth/usecases/LoginUserUseCase';

// Services
import { OpenAIService } from '../../services/OpenAIService';
import { AuthService } from '../../services/AuthService';

export const setupRoutes = (app: Express) => {
  // Initialize repositories
  const chatRepository = new PostgresChatRepository();
  const quotaRepository = new PostgresQuotaRepository();
  const subscriptionRepository = new PostgresSubscriptionRepository();
  const userRepository = new PostgresUserRepository();

  // Initialize services
  const openAIService = new OpenAIService();
  const authService = new AuthService();

  // Initialize use cases
  const sendChatMessageUseCase = new SendChatMessageUseCase(
    chatRepository,
    quotaRepository,
    subscriptionRepository,
    openAIService
  );
  const registerUserUseCase = new RegisterUserUseCase(userRepository, authService);
  const loginUserUseCase = new LoginUserUseCase(userRepository, authService);

  // Initialize controllers
  const chatController = new ChatController(sendChatMessageUseCase);
  const authController = new AuthController(registerUserUseCase, loginUserUseCase);

  // Health check (no auth)
  app.get('/health', (_req, res) => {
    res.status(200).json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      modules: ['AI Chat Module v1.0', 'Subscription Module v2.0']
    });
  });

  // Module 2 routes FIRST (includes public OAuth routes)
  const module2Router = setupModule2Routes();
  app.use('/api/v1', module2Router);

  // Module 1: Public routes (with rate limiting)
  const publicRouter = Router();
  publicRouter.post(
    '/auth/register',
    rateLimitMiddleware.byIP('auth'),
    (req, res, next) => authController.register(req, res, next)
  );
  publicRouter.post(
    '/auth/login',
    rateLimitMiddleware.byIP('auth'),
    (req, res, next) => authController.login(req, res, next)
  );

  // Module 1: Protected routes (with rate limiting)
  const protectedRouter = Router();
  protectedRouter.use(authMiddleware);
  protectedRouter.post(
    '/chat/message',
    rateLimitMiddleware.combined('chat'),
    (req, res, next) => chatController.sendMessage(req, res, next)
  );

  // Mount Module 1 routers
  app.use('/api/v1', publicRouter);
  app.use('/api/v1', protectedRouter);
};
