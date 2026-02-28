import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { AuthService } from '../../../infrastructure/services/AuthService';
import { UnauthorizedError } from '../../../domain/errors/UnauthorizedError';

export interface LoginUserRequest {
  email: string;
  password: string;
}

export interface LoginUserResponse {
  userId: string;
  email: string;
  token: string;
}

export class LoginUserUseCase {
  constructor(
    private userRepository: IUserRepository,
    private authService: AuthService
  ) {}

  async execute(request: LoginUserRequest): Promise<LoginUserResponse> {
    const { email, password } = request;

    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Verify password
    const isValid = await this.authService.comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Generate token
    const token = this.authService.generateToken(user.id);

    return {
      userId: user.id,
      email: user.email,
      token
    };
  }
}
