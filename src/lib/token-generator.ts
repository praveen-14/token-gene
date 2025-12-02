import crypto from 'crypto';

/**
 * Generate a secure random token string
 */
export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Generate a unique token ID
 */
export function generateTokenId(): string {
  return `token_${crypto.randomBytes(16).toString('hex')}`;
}

