import { Request, Response, NextFunction } from 'express';
import { MockOAuthService } from '../../services/MockOAuthService';
import { UnauthorizedError } from '../../../domain/errors/UnauthorizedError';
import crypto from 'crypto';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  requestId?: string;
  requestSignature?: string;
  requestTimestamp?: number;
}

/**
 * Advanced Authentication Middleware
 * Implements multiple security layers:
 * 1. OAuth token validation
 * 2. Request signature verification (proof-of-possession)
 * 3. Timestamp validation (replay attack prevention)
 * 4. Nonce validation
 */
export class AdvancedAuthMiddleware {
  private oauthService: MockOAuthService;
  private usedNonces: Set<string>;
  private nonceCleanupInterval: NodeJS.Timeout;

  constructor() {
    this.oauthService = new MockOAuthService();
    this.usedNonces = new Set();
    
    // Clean up old nonces every 5 minutes
    this.nonceCleanupInterval = setInterval(() => {
      this.usedNonces.clear();
    }, 5 * 60 * 1000);
  }

  /**
   * Main authentication middleware
   */
  authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // 1. Extract and validate OAuth token
      const token = this.extractToken(req);
      if (!token) {
        throw new UnauthorizedError('No access token provided');
      }

      const tokenValidation = await this.oauthService.validateToken(token);
      if (!tokenValidation.valid) {
        throw new UnauthorizedError(`Invalid token: ${tokenValidation.error}`);
      }

      // 2. Validate request signature (proof-of-possession)
      await this.validateRequestSignature(req);

      // 3. Validate timestamp (prevent replay attacks)
      this.validateTimestamp(req);

      // 4. Validate nonce (prevent duplicate requests)
      this.validateNonce(req);

      // Attach user info to request
      req.userId = tokenValidation.userId;
      req.userEmail = tokenValidation.email;
      req.requestId = this.generateRequestId();

      next();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: error.message
          }
        });
      } else {
        next(error);
      }
    }
  };

  /**
   * Extract Bearer token from Authorization header
   */
  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Validate request signature
   * Client must sign requests with: HMAC-SHA256(method + url + timestamp + body, secret)
   */
  private async validateRequestSignature(req: AuthenticatedRequest): Promise<void> {
    const signature = req.headers['x-request-signature'] as string;
    const timestamp = req.headers['x-request-timestamp'] as string;

    // In development, signature is optional
    if (process.env.NODE_ENV === 'development' && !signature) {
      return;
    }

    if (!signature || !timestamp) {
      throw new UnauthorizedError('Missing request signature or timestamp');
    }

    // Reconstruct the signature
    const payload = `${req.method}${req.originalUrl}${timestamp}${JSON.stringify(req.body || {})}`;
    const secret = process.env.REQUEST_SIGNING_SECRET || 'default-signing-secret';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    if (signature !== expectedSignature) {
      throw new UnauthorizedError('Invalid request signature');
    }

    req.requestSignature = signature;
    req.requestTimestamp = parseInt(timestamp);
  }

  /**
   * Validate request timestamp (prevent replay attacks)
   * Requests older than 5 minutes are rejected
   */
  private validateTimestamp(req: AuthenticatedRequest): void {
    const timestamp = req.headers['x-request-timestamp'] as string;
    
    // In development, timestamp validation is relaxed
    if (process.env.NODE_ENV === 'development' && !timestamp) {
      return;
    }

    if (!timestamp) {
      throw new UnauthorizedError('Missing request timestamp');
    }

    const requestTime = parseInt(timestamp);
    const currentTime = Date.now();
    const maxAge = 5 * 60 * 1000; // 5 minutes

    if (Math.abs(currentTime - requestTime) > maxAge) {
      throw new UnauthorizedError('Request timestamp expired');
    }
  }

  /**
   * Validate nonce (prevent duplicate requests)
   */
  private validateNonce(req: AuthenticatedRequest): void {
    const nonce = req.headers['x-request-nonce'] as string;
    
    // In development, nonce is optional
    if (process.env.NODE_ENV === 'development' && !nonce) {
      return;
    }

    if (!nonce) {
      throw new UnauthorizedError('Missing request nonce');
    }

    if (this.usedNonces.has(nonce)) {
      throw new UnauthorizedError('Nonce already used (possible replay attack)');
    }

    this.usedNonces.add(nonce);
  }

  private generateRequestId(): string {
    return `req-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  }

  cleanup(): void {
    clearInterval(this.nonceCleanupInterval);
  }
}

export const advancedAuthMiddleware = new AdvancedAuthMiddleware();
