import { CreateTokenRequest } from '@/types/token';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateCreateTokenRequest(
  body: unknown
): { valid: true; data: CreateTokenRequest } | { valid: false; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!body || typeof body !== 'object') {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'Request body must be a valid object' }],
    };
  }

  const request = body as Record<string, unknown>;

  // Validate userId
  if (!request.userId || typeof request.userId !== 'string' || request.userId.trim() === '') {
    errors.push({
      field: 'userId',
      message: 'userId must be a non-empty string',
    });
  }

  // Validate scopes
  if (!Array.isArray(request.scopes) || request.scopes.length === 0) {
    errors.push({
      field: 'scopes',
      message: 'scopes must be a non-empty array of strings',
    });
  } else {
    const invalidScopes = request.scopes.filter(
      (scope) => typeof scope !== 'string' || scope.trim() === ''
    );
    if (invalidScopes.length > 0) {
      errors.push({
        field: 'scopes',
        message: 'All scopes must be non-empty strings',
      });
    }
  }

  // Validate expiresInMinutes
  if (
    typeof request.expiresInMinutes !== 'number' ||
    !Number.isInteger(request.expiresInMinutes) ||
    request.expiresInMinutes <= 0
  ) {
    errors.push({
      field: 'expiresInMinutes',
      message: 'expiresInMinutes must be a positive integer',
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      userId: (request.userId as string).trim(),
      scopes: (request.scopes as string[]).map((s) => s.trim()),
      expiresInMinutes: request.expiresInMinutes as number,
    },
  };
}

export function validateUserId(userId: unknown): string | null {
  if (typeof userId === 'string' && userId.trim() !== '') {
    return userId.trim();
  }
  return null;
}

