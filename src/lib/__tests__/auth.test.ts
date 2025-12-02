import { validateApiKey } from '../auth';
import { NextRequest } from 'next/server';

describe('validateApiKey', () => {
  const originalEnv = process.env.API_KEY;

  afterEach(() => {
    // Restore original environment
    if (originalEnv) {
      process.env.API_KEY = originalEnv;
    } else {
      delete process.env.API_KEY;
    }
  });

  it('should allow requests when API_KEY is not set', () => {
    delete process.env.API_KEY;

    const request = new NextRequest('http://localhost:3000/api/tokens', {
      method: 'POST',
    });

    const result = validateApiKey(request);
    expect(result.valid).toBe(true);
    expect(result.response).toBeUndefined();
  });

  it('should reject requests without API key when API_KEY is set', () => {
    process.env.API_KEY = 'test-api-key';

    const request = new NextRequest('http://localhost:3000/api/tokens', {
      method: 'POST',
    });

    const result = validateApiKey(request);
    expect(result.valid).toBe(false);
    expect(result.response).toBeDefined();
    expect(result.response?.status).toBe(401);
  });

  it('should reject requests with invalid API key', () => {
    process.env.API_KEY = 'test-api-key';

    const request = new NextRequest('http://localhost:3000/api/tokens', {
      method: 'POST',
      headers: {
        'X-API-Key': 'wrong-key',
      },
    });

    const result = validateApiKey(request);
    expect(result.valid).toBe(false);
    expect(result.response).toBeDefined();
    expect(result.response?.status).toBe(401);
  });

  it('should allow requests with valid API key', () => {
    process.env.API_KEY = 'test-api-key';

    const request = new NextRequest('http://localhost:3000/api/tokens', {
      method: 'POST',
      headers: {
        'X-API-Key': 'test-api-key',
      },
    });

    const result = validateApiKey(request);
    expect(result.valid).toBe(true);
    expect(result.response).toBeUndefined();
  });
});

