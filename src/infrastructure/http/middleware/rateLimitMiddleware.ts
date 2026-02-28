import { Request, Response, NextFunction } from 'express';
import { DatabaseConnection } from '../../database/connection';
import { logger } from '../../logging/logger';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 5 }, // 5 requests per 15 minutes
  chat: { windowMs: 60 * 1000, maxRequests: 20 }, // 20 requests per minute
  subscription: { windowMs: 60 * 1000, maxRequests: 10 }, // 10 requests per minute
  default: { windowMs: 60 * 1000, maxRequests: 100 } // 100 requests per minute
};

export class RateLimitMiddleware {
  private db = DatabaseConnection.getInstance();

  /**
   * Rate limit by IP address
   */
  byIP = (limitType: keyof typeof RATE_LIMITS = 'default') => {
    return async (req: Request, res: Response, next: NextFunction) => {
      const ip = this.getClientIP(req);
      const identifier = `ip:${ip}`;
      
      await this.checkRateLimit(identifier, limitType, req, res, next);
    };
  };

  /**
   * Rate limit by user ID
   */
  byUser = (limitType: keyof typeof RATE_LIMITS = 'default') => {
    return async (req: any, res: Response, next: NextFunction) => {
      const userId = req.userId;
      
      if (!userId) {
        return next();
      }

      const identifier = `user:${userId}`;
      await this.checkRateLimit(identifier, limitType, req, res, next);
    };
  };

  /**
   * Combined rate limiting (both IP and user)
   */
  combined = (limitType: keyof typeof RATE_LIMITS = 'default') => {
    return async (req: any, res: Response, next: NextFunction) => {
      // Check IP rate limit first
      const ip = this.getClientIP(req);
      const ipIdentifier = `ip:${ip}`;
      
      try {
        await this.checkRateLimitInternal(ipIdentifier, limitType);
      } catch (error) {
        return this.sendRateLimitError(res, limitType);
      }

      // Check user rate limit if authenticated
      if (req.userId) {
        const userIdentifier = `user:${req.userId}`;
        try {
          await this.checkRateLimitInternal(userIdentifier, limitType);
        } catch (error) {
          return this.sendRateLimitError(res, limitType);
        }
      }

      next();
    };
  };

  private async checkRateLimit(
    identifier: string,
    limitType: keyof typeof RATE_LIMITS,
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await this.checkRateLimitInternal(identifier, limitType);
      next();
    } catch (error) {
      this.sendRateLimitError(res, limitType);
    }
  }

  private async checkRateLimitInternal(
    identifier: string,
    limitType: keyof typeof RATE_LIMITS
  ): Promise<void> {
    const config = RATE_LIMITS[limitType];
    const windowStart = new Date(Date.now() - config.windowMs);
    const endpoint = limitType;

    const query = `
      INSERT INTO rate_limit_tracking (id, identifier, endpoint, request_count, window_start, created_at)
      VALUES (gen_random_uuid(), $1, $2, 1, NOW(), NOW())
      ON CONFLICT (identifier, endpoint, window_start)
      DO UPDATE SET 
        request_count = rate_limit_tracking.request_count + 1,
        created_at = NOW()
      RETURNING request_count
    `;

    const result = await this.db.query(query, [identifier, endpoint]);
    const requestCount = result.rows[0]?.request_count || 0;

    // Clean up old entries
    await this.cleanupOldEntries(windowStart);

    if (requestCount > config.maxRequests) {
      logger.warn('Rate limit exceeded', {
        identifier,
        endpoint,
        requestCount,
        limit: config.maxRequests
      });
      throw new Error('Rate limit exceeded');
    }
  }

  private async cleanupOldEntries(windowStart: Date): Promise<void> {
    // Cleanup runs occasionally (10% chance)
    if (Math.random() > 0.1) return;

    const query = `
      DELETE FROM rate_limit_tracking
      WHERE window_start < $1
    `;
    await this.db.query(query, [windowStart]);
  }

  private sendRateLimitError(res: Response, limitType: keyof typeof RATE_LIMITS): void {
    const config = RATE_LIMITS[limitType];
    const retryAfter = Math.ceil(config.windowMs / 1000);

    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        retryAfter
      }
    });
  }

  private getClientIP(req: Request): string {
    return (
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      (req.headers['x-real-ip'] as string) ||
      req.socket.remoteAddress ||
      'unknown'
    );
  }
}

export const rateLimitMiddleware = new RateLimitMiddleware();
