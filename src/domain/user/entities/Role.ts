export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export class UserRole {
  constructor(
    public readonly userId: string,
    public readonly role: Role
  ) {}

  isAdmin(): boolean {
    return this.role === Role.ADMIN;
  }

  isUser(): boolean {
    return this.role === Role.USER;
  }
}
