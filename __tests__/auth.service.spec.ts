import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { UserRole } from '../src/users/user.entity';

jest.mock('bcrypt', () => ({
  compare: jest.fn().mockResolvedValue(true),
  hash: jest.fn().mockResolvedValue('hashed')
}));

describe('AuthService', () => {
  const mockUsersService = {
    findByEmail: jest.fn(),
    create: jest.fn()
  };

  const mockJwt = { sign: jest.fn().mockReturnValue('signed-token') };

  const service = new AuthService(mockUsersService as unknown as UsersService, mockJwt as unknown as JwtService, {
    recordAndEmit: jest.fn()
  } as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers a new user and returns token', async () => {
    mockUsersService.findByEmail.mockResolvedValue(null);
    mockUsersService.create.mockResolvedValue({
      id: 'u1',
      email: 'new@example.com',
      role: UserRole.USER
    });

    const result = await service.register({ email: 'new@example.com', password: 'secret' });
    expect(mockUsersService.create).toHaveBeenCalled();
    expect(result.accessToken).toBe('signed-token');
    expect(result.user.email).toBe('new@example.com');
  });

  it('throws on duplicate email', async () => {
    mockUsersService.findByEmail.mockResolvedValue({ id: 'x' });
    await expect(service.register({ email: 'dup@example.com', password: 'secret' })).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('logs in existing user with valid password', async () => {
    mockUsersService.findByEmail.mockResolvedValue({
      id: 'u2',
      email: 'user@example.com',
      password: 'hashed',
      role: UserRole.USER
    });

    const result = await service.login('user@example.com', 'secret');
    expect(result.accessToken).toBe('signed-token');
    expect(result.user.email).toBe('user@example.com');
  });
});

