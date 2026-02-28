import { Role } from './Role';

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly createdAt: Date,
    public readonly role: Role = Role.USER
  ) {}

  static create(id: string, email: string, passwordHash: string, role: Role = Role.USER): User {
    return new User(id, email, passwordHash, new Date(), role);
  }

  isAdmin(): boolean {
    return this.role === Role.ADMIN;
  }

  isUser(): boolean {
    return this.role === Role.USER;
  }
}
