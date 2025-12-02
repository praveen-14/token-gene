import { validateCreateTokenRequest, validateUserId } from '../validation';

describe('validateCreateTokenRequest', () => {
  it('should validate a correct request', () => {
    const request = {
      userId: '123',
      scopes: ['read', 'write'],
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.userId).toBe('123');
      expect(result.data.scopes).toEqual(['read', 'write']);
      expect(result.data.expiresInMinutes).toBe(60);
    }
  });

  it('should reject empty userId', () => {
    const request = {
      userId: '',
      scopes: ['read'],
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.some((e) => e.field === 'userId')).toBe(true);
    }
  });

  it('should reject non-string userId', () => {
    const request = {
      userId: 123,
      scopes: ['read'],
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
  });

  it('should reject empty scopes array', () => {
    const request = {
      userId: '123',
      scopes: [],
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.some((e) => e.field === 'scopes')).toBe(true);
    }
  });

  it('should reject non-array scopes', () => {
    const request = {
      userId: '123',
      scopes: 'read',
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
  });

  it('should reject non-positive expiresInMinutes', () => {
    const request = {
      userId: '123',
      scopes: ['read'],
      expiresInMinutes: -1,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.some((e) => e.field === 'expiresInMinutes')).toBe(true);
    }
  });

  it('should reject non-integer expiresInMinutes', () => {
    const request = {
      userId: '123',
      scopes: ['read'],
      expiresInMinutes: 60.5,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(false);
  });

  it('should trim userId and scopes', () => {
    const request = {
      userId: '  123  ',
      scopes: ['  read  ', '  write  '],
      expiresInMinutes: 60,
    };

    const result = validateCreateTokenRequest(request);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.userId).toBe('123');
      expect(result.data.scopes).toEqual(['read', 'write']);
    }
  });
});

describe('validateUserId', () => {
  it('should validate a correct userId', () => {
    expect(validateUserId('123')).toBe('123');
    expect(validateUserId('user-123')).toBe('user-123');
  });

  it('should reject empty string', () => {
    expect(validateUserId('')).toBeNull();
    expect(validateUserId('   ')).toBeNull();
  });

  it('should reject non-string values', () => {
    expect(validateUserId(null)).toBeNull();
    expect(validateUserId(undefined)).toBeNull();
    expect(validateUserId(123)).toBeNull();
  });

  it('should trim whitespace', () => {
    expect(validateUserId('  123  ')).toBe('123');
  });
});

