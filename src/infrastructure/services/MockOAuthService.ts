import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token?: string;
}

export interface OAuthUserInfo {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
}

export interface TokenValidationResult {
  valid: boolean;
  userId?: string;
  email?: string;
  error?: string;
}

/**
 * Mock OAuth Service
 * Simulates OAuth2/OpenID Connect provider behavior
 * In production, replace with Auth0, Keycloak, or similar
 */
export class MockOAuthService {
  private readonly issuer = 'https://mock-oauth.example.com';
  private readonly audience = 'ai-chat-api';
  private readonly secret: string;

  constructor() {
    this.secret = process.env.OAUTH_SECRET || 'mock-oauth-secret-key';
  }

  /**
   * Simulate OAuth authorization code flow
   */
  async exchangeCodeForToken(code: string): Promise<OAuthTokenResponse> {
    // Simulate API delay
    await this.delay(200);

    // In real OAuth, this would validate the code with the provider
    // For mock, we just generate tokens
    const userId = uuidv4();
    const email = `user-${code}@example.com`;

    const accessToken = this.generateAccessToken(userId, email);
    const idToken = this.generateIdToken(userId, email);
    const refreshToken = this.generateRefreshToken(userId);

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600,
      refresh_token: refreshToken,
      id_token: idToken
    };
  }

  /**
   * Validate access token
   * Simulates token introspection endpoint
   */
  async validateToken(token: string): Promise<TokenValidationResult> {
    try {
      const decoded = jwt.verify(token, this.secret) as any;

      // Validate issuer and audience
      if (decoded.iss !== this.issuer) {
        return { valid: false, error: 'Invalid issuer' };
      }

      if (decoded.aud !== this.audience) {
        return { valid: false, error: 'Invalid audience' };
      }

      // Check expiry
      if (decoded.exp && decoded.exp < Date.now() / 1000) {
        return { valid: false, error: 'Token expired' };
      }

      return {
        valid: true,
        userId: decoded.sub,
        email: decoded.email
      };
    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Invalid token'
      };
    }
  }

  /**
   * Get user info from token
   * Simulates userinfo endpoint
   */
  async getUserInfo(token: string): Promise<OAuthUserInfo | null> {
    const validation = await this.validateToken(token);
    
    if (!validation.valid || !validation.userId) {
      return null;
    }

    return {
      sub: validation.userId,
      email: validation.email!,
      email_verified: true,
      name: `User ${validation.userId.substring(0, 8)}`
    };
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<OAuthTokenResponse> {
    try {
      const decoded = jwt.verify(refreshToken, this.secret) as any;
      
      const newAccessToken = this.generateAccessToken(decoded.sub, decoded.email);
      const newIdToken = this.generateIdToken(decoded.sub, decoded.email);

      return {
        access_token: newAccessToken,
        token_type: 'Bearer',
        expires_in: 3600,
        id_token: newIdToken
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  private generateAccessToken(userId: string, email: string): string {
    return jwt.sign(
      {
        sub: userId,
        email,
        iss: this.issuer,
        aud: this.audience,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
        scope: 'openid profile email'
      },
      this.secret
    );
  }

  private generateIdToken(userId: string, email: string): string {
    return jwt.sign(
      {
        sub: userId,
        email,
        email_verified: true,
        iss: this.issuer,
        aud: this.audience,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      },
      this.secret
    );
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign(
      {
        sub: userId,
        type: 'refresh',
        iss: this.issuer,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (30 * 24 * 3600) // 30 days
      },
      this.secret
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
