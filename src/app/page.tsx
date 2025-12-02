'use client';

import { useState } from 'react';
import { TokenResponse, CreateTokenResponse, ErrorResponse } from '@/types/token';
import styles from './page.module.css';

export default function Home() {
  const [userId, setUserId] = useState('');
  const [scopes, setScopes] = useState('');
  const [expiresInMinutes, setExpiresInMinutes] = useState('60');
  const [searchUserId, setSearchUserId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [tokens, setTokens] = useState<TokenResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const scopesArray = scopes
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (apiKey.trim()) {
        headers['X-API-Key'] = apiKey.trim();
      }

      const response = await fetch('/api/tokens', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          userId: userId.trim(),
          scopes: scopesArray,
          expiresInMinutes: parseInt(expiresInMinutes, 10),
        }),
      });

      const data: CreateTokenResponse | ErrorResponse = await response.json();

      if (!response.ok) {
        const errorData = data as ErrorResponse;
        setError(errorData.message || errorData.error);
        return;
      }

      const tokenData = data as CreateTokenResponse;
      setSuccess(`Token created successfully! Token ID: ${tokenData.id}`);
      
      // Reset form
      setUserId('');
      setScopes('');
      setExpiresInMinutes('60');
    } catch (err) {
      setError('Failed to create token. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleListTokens = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const headers: HeadersInit = {};
      
      if (apiKey.trim()) {
        headers['X-API-Key'] = apiKey.trim();
      }

      const response = await fetch(`/api/tokens?userId=${encodeURIComponent(searchUserId.trim())}`, {
        headers,
      });

      const data: TokenResponse[] | ErrorResponse = await response.json();

      if (!response.ok) {
        const errorData = data as ErrorResponse;
        setError(errorData.message || errorData.error);
        setTokens([]);
        return;
      }

      const tokensData = data as TokenResponse[];
      setTokens(tokensData);
      setSuccess(`Found ${tokensData.length} non-expired token(s)`);
    } catch (err) {
      setError('Failed to fetch tokens. Please try again.');
      setTokens([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Token Management Service</h1>
        <p className={styles.subtitle}>Create and manage access tokens for users</p>

        {/* API Key Input */}
        <div className={styles.card} style={{ marginBottom: '2rem' }}>
          <h2 className={styles.cardTitle}>API Authentication</h2>
          <div className={styles.formGroup}>
            <label htmlFor="apiKey" className={styles.label}>
              API Key (optional)
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className={styles.input}
              placeholder="Enter API key if authentication is enabled"
            />
            <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>
              If the server requires authentication, enter your API key here. It will be included in all API requests.
            </p>
          </div>
        </div>

        <div className={styles.grid}>
          {/* Create Token Form */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Create New Token</h2>
            <form onSubmit={handleCreateToken} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="userId" className={styles.label}>
                  User ID *
                </label>
                <input
                  id="userId"
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className={styles.input}
                  placeholder="e.g., 123"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="scopes" className={styles.label}>
                  Scopes (comma-separated) *
                </label>
                <input
                  id="scopes"
                  type="text"
                  value={scopes}
                  onChange={(e) => setScopes(e.target.value)}
                  className={styles.input}
                  placeholder="e.g., read, write"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="expiresInMinutes" className={styles.label}>
                  Expires In (minutes) *
                </label>
                <input
                  id="expiresInMinutes"
                  type="number"
                  value={expiresInMinutes}
                  onChange={(e) => setExpiresInMinutes(e.target.value)}
                  className={styles.input}
                  min="1"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={styles.button}
              >
                {loading ? 'Creating...' : 'Create Token'}
              </button>
            </form>
          </div>

          {/* List Tokens Form */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>List Tokens</h2>
            <form onSubmit={handleListTokens} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="searchUserId" className={styles.label}>
                  User ID *
                </label>
                <input
                  id="searchUserId"
                  type="text"
                  value={searchUserId}
                  onChange={(e) => setSearchUserId(e.target.value)}
                  className={styles.input}
                  placeholder="e.g., 123"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={styles.button}
              >
                {loading ? 'Loading...' : 'List Tokens'}
              </button>
            </form>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className={styles.messageError}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {success && (
          <div className={styles.messageSuccess}>
            {success}
          </div>
        )}

        {/* Tokens List */}
        {tokens.length > 0 && (
          <div className={styles.tokensList}>
            <h2 className={styles.tokensTitle}>Tokens</h2>
            {tokens.map((token) => (
              <div key={token.id} className={styles.tokenCard}>
                <div className={styles.tokenHeader}>
                  <span className={styles.tokenId}>{token.id}</span>
                  <span className={styles.tokenBadge}>
                    Expires: {new Date(token.expiresAt).toLocaleString()}
                  </span>
                </div>
                <div className={styles.tokenDetails}>
                  <p><strong>User ID:</strong> {token.userId}</p>
                  <p><strong>Scopes:</strong> {token.scopes.join(', ')}</p>
                  <p><strong>Created:</strong> {new Date(token.createdAt).toLocaleString()}</p>
                  <p className={styles.tokenValue}>
                    <strong>Token:</strong> <code>{token.token}</code>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

