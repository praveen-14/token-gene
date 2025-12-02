import { NextRequest, NextResponse } from 'next/server';
import { ErrorResponse } from '@/types/token';

/**
 * Validates API key from request headers
 * Checks for X-API-Key header and compares it with the configured API key
 */
export function validateApiKey(request: NextRequest): { valid: boolean; response?: NextResponse<ErrorResponse> } {
  const apiKey = request.headers.get('X-API-Key');
  const expectedApiKey = process.env.API_KEY;

  // If no API key is configured, authentication is disabled
  if (!expectedApiKey) {
    return { valid: true };
  }

  // If API key is required but not provided
  if (!apiKey) {
    return {
      valid: false,
      response: NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'API key is required. Please provide X-API-Key header.',
        } as ErrorResponse,
        { status: 401 }
      ),
    };
  }

  // If API key doesn't match
  if (apiKey !== expectedApiKey) {
    return {
      valid: false,
      response: NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'Invalid API key.',
        } as ErrorResponse,
        { status: 401 }
      ),
    };
  }

  return { valid: true };
}

