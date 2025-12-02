import { Token } from '@/types/token';

/**
 * In-memory storage for tokens.
 * In a production environment, this would be replaced with a proper database.
 */
class TokenStorage {
  private tokens: Map<string, Token> = new Map();

  /**
   * Store a new token
   */
  save(token: Token): void {
    this.tokens.set(token.id, token);
  }

  /**
   * Find all non-expired tokens for a given user
   */
  findByUserId(userId: string): Token[] {
    const now = new Date();
    return Array.from(this.tokens.values())
      .filter(
        (token) =>
          token.userId === userId && token.expiresAt > now
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Find a token by ID
   */
  findById(id: string): Token | undefined {
    return this.tokens.get(id);
  }

  /**
   * Get all tokens (for testing/debugging)
   */
  getAll(): Token[] {
    return Array.from(this.tokens.values());
  }

  /**
   * Clear all tokens (for testing)
   */
  clear(): void {
    this.tokens.clear();
  }
}

// Singleton instance
export const tokenStorage = new TokenStorage();

