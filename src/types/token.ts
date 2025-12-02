export interface Token {
  id: string;
  userId: string;
  scopes: string[];
  createdAt: Date;
  expiresAt: Date;
  token: string;
}

export interface CreateTokenRequest {
  userId: string;
  scopes: string[];
  expiresInMinutes: number;
}

export interface CreateTokenResponse {
  id: string;
  userId: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  token: string;
}

export interface TokenResponse {
  id: string;
  userId: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  token: string;
}

export interface ErrorResponse {
  error: string;
  message?: string;
}

