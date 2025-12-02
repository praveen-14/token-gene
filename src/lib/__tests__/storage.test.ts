import { tokenStorage } from '../storage';
import { Token } from '@/types/token';

describe('TokenStorage', () => {
  beforeEach(() => {
    tokenStorage.clear();
  });

  it('should save and retrieve tokens', () => {
    const token: Token = {
      id: 'token_1',
      userId: '123',
      scopes: ['read'],
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      token: 'abc123',
    };

    tokenStorage.save(token);
    const found = tokenStorage.findById('token_1');

    expect(found).toBeDefined();
    expect(found?.id).toBe('token_1');
    expect(found?.userId).toBe('123');
  });

  it('should find tokens by userId', () => {
    const now = new Date();
    const token1: Token = {
      id: 'token_1',
      userId: '123',
      scopes: ['read'],
      createdAt: now,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      token: 'abc123',
    };

    const token2: Token = {
      id: 'token_2',
      userId: '123',
      scopes: ['write'],
      createdAt: now,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      token: 'def456',
    };

    const token3: Token = {
      id: 'token_3',
      userId: '456',
      scopes: ['read'],
      createdAt: now,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      token: 'ghi789',
    };

    tokenStorage.save(token1);
    tokenStorage.save(token2);
    tokenStorage.save(token3);

    const tokens = tokenStorage.findByUserId('123');
    expect(tokens).toHaveLength(2);
    expect(tokens.map((t) => t.id)).toContain('token_1');
    expect(tokens.map((t) => t.id)).toContain('token_2');
  });

  it('should exclude expired tokens', () => {
    const now = new Date();
    const expiredToken: Token = {
      id: 'token_expired',
      userId: '123',
      scopes: ['read'],
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() - 60 * 60 * 1000), // Expired 1 hour ago
      token: 'expired',
    };

    const validToken: Token = {
      id: 'token_valid',
      userId: '123',
      scopes: ['read'],
      createdAt: now,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      token: 'valid',
    };

    tokenStorage.save(expiredToken);
    tokenStorage.save(validToken);

    const tokens = tokenStorage.findByUserId('123');
    expect(tokens).toHaveLength(1);
    expect(tokens[0].id).toBe('token_valid');
  });

  it('should return empty array for non-existent userId', () => {
    const tokens = tokenStorage.findByUserId('nonexistent');
    expect(tokens).toHaveLength(0);
  });
});

