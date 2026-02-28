import { Request, Response, NextFunction } from 'express';
import { MockOAuthService } from '../../services/MockOAuthService';
import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { User } from '../../../domain/user/entities/User';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const OAuthCallbackSchema = z.object({
  code: z.string().min(1)
});

const RefreshTokenSchema = z.object({
  refresh_token: z.string().min(1)
});

/**
 * OAuth Controller
 * Handles OAuth2/OpenID Connect flow
 */
export class OAuthController {
  private oauthService: MockOAuthService;

  constructor(private userRepository: IUserRepository) {
    this.oauthService = new MockOAuthService();
  }

  /**
   * OAuth callback endpoint
   * Exchanges authorization code for tokens
   */
  async callback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = OAuthCallbackSchema.safeParse(req.body);
      
      if (!validation.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
        return;
      }

      const { code } = validation.data;

      // Exchange code for tokens (this generates new tokens)
      const tokenResponse = await this.oauthService.exchangeCodeForToken(code);

      // Decode the access token to get user info (don't validate yet, we just created it)
      const decoded = require('jsonwebtoken').decode(tokenResponse.access_token) as any;
      
      if (!decoded || !decoded.email) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Failed to decode token'
          }
        });
        return;
      }

      // Find or create user
      let user = await this.userRepository.findByEmail(decoded.email);
      
      if (!user) {
        // Create new user
        user = User.create(decoded.sub, decoded.email, ''); // No password for OAuth users
        await this.userRepository.save(user);
      }

      res.status(200).json({
        data: {
          userId: user.id,
          email: user.email,
          access_token: tokenResponse.access_token,
          token_type: tokenResponse.token_type,
          expires_in: tokenResponse.expires_in,
          refresh_token: tokenResponse.refresh_token,
          id_token: tokenResponse.id_token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh token endpoint
   */
  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = RefreshTokenSchema.safeParse(req.body);
      
      if (!validation.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request',
            details: validation.error.errors
          }
        });
        return;
      }

      const { refresh_token } = validation.data;

      // Refresh access token
      const tokenResponse = await this.oauthService.refreshAccessToken(refresh_token);

      res.status(200).json({
        data: tokenResponse
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get authorization URL
   * In a real implementation, this would redirect to the OAuth provider
   */
  async authorize(req: Request, res: Response): Promise<void> {
    const redirectUri = req.query.redirect_uri || 'http://localhost:3000/oauth/callback';
    const state = req.query.state || 'random-state';

    // In a real OAuth flow, this would redirect to the provider's authorization page
    // For mock, we return the authorization URL
    res.status(200).json({
      data: {
        authorization_url: `https://mock-oauth.example.com/authorize?client_id=mock-client&redirect_uri=${redirectUri}&state=${state}&response_type=code&scope=openid profile email`,
        message: 'In production, redirect user to this URL. For testing, use any code value in the callback endpoint.'
      }
    });
  }
}
