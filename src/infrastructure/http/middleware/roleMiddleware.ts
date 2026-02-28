import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './advancedAuthMiddleware';
import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { PostgresUserRepository } from '../../repositories/PostgresUserRepository';
import { Role } from '../../../domain/user/entities/Role';

export class RoleMiddleware {
  private userRepository: IUserRepository;

  constructor() {
    this.userRepository = new PostgresUserRepository();
  }

  /**
   * Require specific role(s)
   */
  requireRole = (...allowedRoles: Role[]) => {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.userId) {
          return res.status(401).json({
            error: {
              code: 'UNAUTHORIZED',
              message: 'Authentication required'
            }
          });
        }

        // Get user role from database
        const user = await this.userRepository.findById(req.userId);
        if (!user) {
          return res.status(401).json({
            error: {
              code: 'UNAUTHORIZED',
              message: 'User not found'
            }
          });
        }

        const userRole = (user as any).role || Role.USER;
        req.userRole = userRole;

        // Check if user has required role
        if (!allowedRoles.includes(userRole)) {
          return res.status(403).json({
            error: {
              code: 'FORBIDDEN',
              message: 'Insufficient permissions'
            }
          });
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  };

  /**
   * Require admin role
   */
  requireAdmin = () => {
    return this.requireRole(Role.ADMIN);
  };

  /**
   * Require user or admin role
   */
  requireUser = () => {
    return this.requireRole(Role.USER, Role.ADMIN);
  };
}

export const roleMiddleware = new RoleMiddleware();
