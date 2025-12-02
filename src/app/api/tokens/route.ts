import { NextRequest, NextResponse } from 'next/server';
import { tokenStorage } from '@/lib/storage';
import { generateToken, generateTokenId } from '@/lib/token-generator';
import { validateCreateTokenRequest, validateUserId } from '@/lib/validation';
import { validateApiKey } from '@/lib/auth';
import { Token, CreateTokenResponse, TokenResponse, ErrorResponse } from '@/types/token';

/**
 * POST /api/tokens
 * Create a new token for a user
 * Requires X-API-Key header if API_KEY environment variable is set
 */
export async function POST(request: NextRequest): Promise<NextResponse<CreateTokenResponse | ErrorResponse>> {
  // Validate API key
  const authResult = validateApiKey(request);
  if (!authResult.valid) {
    return authResult.response!;
  }

  try {
    const body = await request.json();
    const validation = validateCreateTokenRequest(body);

    if (!validation.valid) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: validation.errors.map((e: { field: string; message: string }) => `${e.field}: ${e.message}`).join(', '),
        } as ErrorResponse,
        { status: 400 }
      );
    }

    const { userId, scopes, expiresInMinutes } = validation.data;

    // Generate token and calculate expiry
    const now = new Date();
    const expiresAt = new Date(now.getTime() + expiresInMinutes * 60 * 1000);

    const token: Token = {
      id: generateTokenId(),
      userId,
      scopes,
      createdAt: now,
      expiresAt,
      token: generateToken(),
    };

    tokenStorage.save(token);

    const response: CreateTokenResponse = {
      id: token.id,
      userId: token.userId,
      scopes: token.scopes,
      createdAt: token.createdAt.toISOString(),
      expiresAt: token.expiresAt.toISOString(),
      token: token.token,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          error: 'Invalid JSON',
          message: 'Request body must be valid JSON',
        } as ErrorResponse,
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'An unexpected error occurred',
      } as ErrorResponse,
      { status: 500 }
    );
  }
}

/**
 * GET /api/tokens?userId=123
 * List all non-expired tokens for a specific user
 * Requires X-API-Key header if API_KEY environment variable is set
 */
export async function GET(request: NextRequest): Promise<NextResponse<TokenResponse[] | ErrorResponse>> {
  // Validate API key
  const authResult = validateApiKey(request);
  if (!authResult.valid) {
    return authResult.response!;
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    const validatedUserId = validateUserId(userId);
    if (!validatedUserId) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: 'userId query parameter is required and must be a non-empty string',
        } as ErrorResponse,
        { status: 400 }
      );
    }

    const tokens = tokenStorage.findByUserId(validatedUserId);

    const response: TokenResponse[] = tokens.map((token: Token) => ({
      id: token.id,
      userId: token.userId,
      scopes: token.scopes,
      createdAt: token.createdAt.toISOString(),
      expiresAt: token.expiresAt.toISOString(),
      token: token.token,
    }));

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'An unexpected error occurred',
      } as ErrorResponse,
      { status: 500 }
    );
  }
}

