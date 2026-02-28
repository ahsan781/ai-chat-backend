import { IUserRepository } from '../../../domain/user/repositories/IUserRepository';
import { User } from '../../../domain/user/entities/User';
import { AuthService } from '../../../infrastructure/services/AuthService';
import { v4 as uuidv4 } from 'uuid';

export interface RegisterUserRequest {
  email: string;
  password: string;
}

export interface RegisterUserResponse {
  userId: string;
  email: string;
  token: string;
}

export class RegisterUserUseCase {
  constructor(
    private userRepository: IUserRepository,
    private authService: AuthService
  ) {}

  async execute(request: RegisterUserRequest): Promise<RegisterUserResponse> {
    const { email, password } = request;

    // Check if user exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await this.authService.hashPassword(password);

    // Create user
    const userId = uuidv4();
    const user = User.create(userId, email, passwordHash);
    
    await this.userRepository.save(user);

    // Generate token
    const token = this.authService.generateToken(userId);

    return {
      userId,
      email,
      token
    };
  }
}
