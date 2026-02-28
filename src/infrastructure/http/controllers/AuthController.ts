import { Request, Response, NextFunction } from 'express';
import { RegisterUserUseCase } from '../../../application/auth/usecases/RegisterUserUseCase';
import { LoginUserUseCase } from '../../../application/auth/usecases/LoginUserUseCase';
import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export class AuthController {
  constructor(
    private registerUserUseCase: RegisterUserUseCase,
    private loginUserUseCase: LoginUserUseCase
  ) {}

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = RegisterSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
      }

      const response = await this.registerUserUseCase.execute(validation.data);

      res.status(201).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = LoginSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
      }

      const response = await this.loginUserUseCase.execute(validation.data);

      res.status(200).json({
        data: response
      });
    } catch (error) {
      next(error);
    }
  }
}
